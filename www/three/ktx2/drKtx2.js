import { KTX2Loader } from './jsm/loaders/KTX2Loader.js';
class DR_KTX2Loader extends KTX2Loader {
  constructor(m) { super(m); this.setTranscoderPath(new URL('./basis/', import.meta.url).href); this.setWorkerLimit(2); }
}
window.DR_KTX2Loader = DR_KTX2Loader;
