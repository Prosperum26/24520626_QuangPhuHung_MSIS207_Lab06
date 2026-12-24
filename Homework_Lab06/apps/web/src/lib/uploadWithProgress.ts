// XHR vì fetch không báo được tiến độ upload. Ảnh đi thẳng lên Cloudinary, không qua API của mình.
export function uploadWithProgress(url: string, form: FormData, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload thất bại (${xhr.status})`)));
    xhr.onerror = () => reject(new Error('Mất kết nối khi upload'));
    xhr.send(form);
  });
}
