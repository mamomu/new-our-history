export interface GraphicsCapability {
  webglSupported: boolean;
  isSoftwareGl: boolean;
  isCompactViewport: boolean;
  particleCount: number;
  dustCount: number;
  maxDpr: number;
  enableShadows: boolean;
}

export function detectGraphicsCapability(): GraphicsCapability {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      webglSupported: true,
      isSoftwareGl: false,
      isCompactViewport: false,
      particleCount: 520,
      dustCount: 160,
      maxDpr: 2,
      enableShadows: true,
    };
  }

  const isCompactViewport =
    window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

  let webglSupported = false;
  let isSoftwareGl = false;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (gl) {
      webglSupported = true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) ?? '');
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    webglSupported = false;
  }

  const hardwareConcurrency = navigator.hardwareConcurrency ?? 4;
  const lowPower = isCompactViewport || hardwareConcurrency <= 4;

  return {
    webglSupported,
    isSoftwareGl,
    isCompactViewport,
    particleCount: isCompactViewport ? 320 : lowPower ? 450 : 720,
    dustCount: isCompactViewport ? 90 : lowPower ? 140 : 220,
    maxDpr: isSoftwareGl ? 1 : isCompactViewport ? 1.5 : 2,
    enableShadows: !isSoftwareGl && !isCompactViewport,
  };
}
