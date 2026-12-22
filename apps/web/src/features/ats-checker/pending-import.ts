/**
 * "Fix these in the editor" survives signing up: the checked file waits in this browser's IndexedDB until the
 * visitor comes back signed in, then it's imported and removed. It never leaves the browser before that.
 */
const DB = "reactive-resume";
const STORE = "pending-import";

function open(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB, 1);
		request.onupgradeneeded = () => request.result.createObjectStore(STORE);
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

// Wait for commit, not just the first request. Reading and deleting a file must be atomic across tabs.
async function write<T>(work: (store: IDBObjectStore, done: (value: T) => void) => void): Promise<T> {
	const db = await open();
	try {
		return await new Promise<T>((resolve, reject) => {
			const tx = db.transaction(STORE, "readwrite");
			let result: T;
			tx.oncomplete = () => resolve(result);
			tx.onabort = () => reject(tx.error ?? new Error("Pending import aborted"));
			work(tx.objectStore(STORE), (value) => {
				result = value;
			});
		});
	} finally {
		db.close();
	}
}

export async function savePendingImport(file: File) {
	const id = crypto.randomUUID();
	await write<void>((store) => {
		store.add({ file, expiresAt: Date.now() + 30 * 60_000 }, id);
	});
	return id;
}

export function clearPendingImports() {
	return write<void>((store) => {
		store.clear();
	});
}

// Old single-key records have no expiry or matching callback. Never import those.
export function collectPendingImports(id?: string) {
	return write<{ file: File | null; remaining: boolean }>((store, done) => {
		let file: File | null = null;
		let remaining = false;
		const request = store.openCursor();
		request.onsuccess = () => {
			const cursor = request.result;
			if (!cursor) {
				done({ file, remaining });
				return;
			}
			const item = cursor.value;
			if (!(item?.file instanceof File) || !(item.expiresAt > Date.now())) cursor.delete();
			else if (cursor.key === id) {
				file = item.file;
				cursor.delete();
			} else remaining = true;
			cursor.continue();
		};
	});
}
