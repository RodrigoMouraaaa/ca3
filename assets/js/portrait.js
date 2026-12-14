/* Each local H.264 frame carries the monochrome picture on the left
   and its opacity on the right. Only the reconstructed canvas is visible. */
window.rmPortrait = function(video, canvas) {
  const temp = document.createElement('canvas');
  const src = temp.getContext('2d',{willReadFrequently:true});
  const dst = canvas.getContext('2d');
  let pixels, last = -1;
  return function render() {
    if(video.readyState < 2 || last === video.currentTime) return;
    const w=video.videoWidth/2, h=video.videoHeight;
    if(!pixels) {
      temp.width=w*2; temp.height=h;
      canvas.width=w; canvas.height=h;
      pixels=dst.createImageData(w,h);
    }
    src.drawImage(video,0,0);
    const raw=src.getImageData(0,0,w*2,h).data, out=pixels.data;
    const stride=w*4;
    for(let y=0,d=0; y<h; y++) {
      let i=y*stride*2;
      for(let end=i+stride;i<end;i+=4,d+=4) {
        const a=raw[i+stride], grey=raw[i];
        out[d]=out[d+1]=out[d+2]=grey;
        out[d+3]=a<9?0:a>246?255:a;
      }
    }
    dst.putImageData(pixels,0,0);
    last=video.currentTime;
  };
};
