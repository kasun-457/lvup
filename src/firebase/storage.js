import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { app } from "./config.js";

const storage = app ? getStorage(app) : null;

export async function uploadImage(path, file) {
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}
