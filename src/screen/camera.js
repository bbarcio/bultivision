/* The view on a flat screen. */
import {cv} from '../draw/gl.js';
import {clamp} from '../rules/math.js';

export let fov=1.1;
export function sizeFP(){const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;cv.width=w*d;cv.height=h*d;const as=w/h;fov=clamp(2*Math.atan(Math.tan(.66)/as),.95,1.35)}
