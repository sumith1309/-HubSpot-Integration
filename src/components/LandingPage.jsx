import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import * as THREE from 'three';

function ShaderPlane({ vertexShader, fragmentShader, uniforms }) {
  const meshRef = useRef(null);
  const { size } = useThree();

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material;
      material.uniforms.u_time.value = state.clock.elapsedTime * 0.5;
      material.uniforms.u_resolution.value.set(size.width, size.height, 1.0);
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

function ShaderBackground({ className = "w-full h-full" }) {
  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    precision highp float;

    varying vec2 vUv;
    uniform float u_time;
    uniform vec3 u_resolution;

    #define STEP 256
    #define EPS .001

    float smin( float a, float b, float k )
    {
        float h = clamp( 0.5+0.5*(b-a)/k, 0.0, 1.0 );
        return mix( b, a, h ) - k*h*(1.0-h);
    }

    const mat2 m = mat2(.8,.6,-.6,.8);

    float noise( in vec2 x )
    {
      return sin(1.5*x.x)*sin(1.5*x.y);
    }

    float fbm6( vec2 p )
    {
        float f = 0.0;
        f += 0.500000*(0.5+0.5*noise( p )); p = m*p*2.02;
        f += 0.250000*(0.5+0.5*noise( p )); p = m*p*2.03;
        f += 0.125000*(0.5+0.5*noise( p )); p = m*p*2.01;
        f += 0.062500*(0.5+0.5*noise( p )); p = m*p*2.04;
        f += 0.015625*(0.5+0.5*noise( p ));
        return f/0.96875;
    }

    mat2 getRot(float a)
    {
        float sa = sin(a), ca = cos(a);
        return mat2(ca,-sa,sa,ca);
    }

    vec3 _position;

    float sphere(vec3 center, float radius)
    {
        return distance(_position,center) - radius;
    }

    float swingPlane(float height)
    {
        vec3 pos = _position + vec3(0.,0.,u_time * 5.5);
        float def =  fbm6(pos.xz * .25) * 0.5;
        
        float way = pow(abs(pos.x) * 34. ,2.5) *.0000125;
        def *= way;
        
        float ch = height + def;
        return max(pos.y - ch,0.);
    }

    float map(vec3 pos)
    {
        _position = pos;
        
        float dist;
        dist = swingPlane(0.);
        
        float sminFactor = 5.25;
        dist = smin(dist,sphere(vec3(0.,-15.,80.),60.),sminFactor);
        return dist;
    }

    vec3 getNormal(vec3 pos)
    {
        vec3 nor = vec3(0.);
        vec3 vv = vec3(0.,1.,-1.)*.01;
        nor.x = map(pos + vv.zxx) - map(pos + vv.yxx);
        nor.y = map(pos + vv.xzx) - map(pos + vv.xyx);
        nor.z = map(pos + vv.xxz) - map(pos + vv.xxy);
        nor /= 2.;
        return normalize(nor);
    }

    void mainImage( out vec4 fragColor, in vec2 fragCoord )
    {
      vec2 uv = (fragCoord.xy-.5*u_resolution.xy)/u_resolution.y;
        
        vec3 rayOrigin = vec3(uv + vec2(0.,6.), -1. );
        vec3 rayDir = normalize(vec3(uv , 1.));
        rayDir.zy = getRot(.15) * rayDir.zy;
        vec3 position = rayOrigin;
        
        float curDist;
        int nbStep = 0;
        
        for(; nbStep < STEP;++nbStep)
        {
            curDist = map(position);
            
            if(curDist < EPS)
                break;
            position += rayDir * curDist * .5;
        }
        
        float f;
        float dist = distance(rayOrigin,position);
        f = dist /(98.);
        f = float(nbStep) / float(STEP);
        f *= .9;
        
        // Add orange tint for HubSpot branding
        vec3 col = vec3(f * 1.1, f * 0.6, f * 0.4);
                
        fragColor = vec4(col,1.0);
    }

    void main() {
      vec4 fragColor;
      vec2 fragCoord = vUv * u_resolution.xy;
      mainImage(fragColor, fragCoord);
      gl_FragColor = fragColor;
    }
  `;

  const shaderUniforms = useMemo(
    () => ({
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector3(1, 1, 1) },
    }),
    []
  );

  return (
    <div className={className}>
      <Canvas className={className}>
        <ShaderPlane
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={shaderUniforms}
        />
      </Canvas>
    </div>
  );
}

export default function LandingPage({ onGetStarted }) {
  const rootRef = useRef(null);
  const bgRef = useRef(null);
  const h1Ref = useRef(null);
  const pRef = useRef(null);
  const ctaRef = useRef(null);
  const featuresRef = useRef(null);

  useEffect(() => {
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {
      const ctas = ctaRef.current ? Array.from(ctaRef.current.children) : [];
      const features = featuresRef.current ? Array.from(featuresRef.current.children) : [];

      // Set initial states
      gsap.set(bgRef.current, { filter: "blur(28px)" });
      gsap.set(h1Ref.current, { opacity: 0, y: 40, filter: "blur(12px)" });
      gsap.set(pRef.current, { opacity: 0, y: 30, filter: "blur(8px)" });
      if (ctas.length) gsap.set(ctas, { opacity: 0, y: 20 });
      if (features.length) gsap.set(features, { opacity: 0, y: 30, scale: 0.95 });

      // Animation timeline
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      
      tl.to(bgRef.current, { filter: "blur(0px)", duration: 1.5 }, 0)
        .to(h1Ref.current, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 0.3)
        .to(pRef.current, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8 }, 0.5)
        .to(ctas, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, 0.7)
        .to(features, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.08 }, 0.9);
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-white"
    >
      {/* 3D Shader Background */}
      <div className="absolute inset-0" ref={bgRef}>
        <ShaderBackground className="h-full w-full" />
      </div>

      {/* Gradient Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/30 to-slate-950/80" />
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(120% 80% at 50% 30%, transparent 40%, rgb(2 6 23) 100%)' }} />

      {/* Main Content */}
      <div className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-8">
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></span>
            <span className="text-sm font-medium text-white/90">HubSpot Integration</span>
          </div>

          {/* Title */}
          <h1
            ref={h1Ref}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light leading-[1.1] tracking-tight"
            style={{ fontFamily: 'Outfit, system-ui, sans-serif' }}
          >
            Clean. Standardize.
            <span className="block mt-2 bg-gradient-to-r from-orange-400 via-orange-300 to-amber-200 bg-clip-text text-transparent font-medium">
              Transform Your Contacts.
            </span>
          </h1>

          {/* Subtitle */}
          <p
            ref={pRef}
            className="mx-auto mt-6 max-w-2xl text-base sm:text-lg font-light tracking-tight text-white/60 leading-relaxed"
          >
            AI-powered contact management for HubSpot. Upload, clean, standardize, 
            and audit your contact data with intelligent automation — all in one seamless workflow.
          </p>

          {/* CTA Buttons */}
          <div
            ref={ctaRef}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onGetStarted}
              className="group relative overflow-hidden bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-4 text-base rounded-xl font-semibold tracking-wide text-white shadow-lg shadow-orange-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/40 hover:scale-105 cursor-pointer"
            >
              <span className="relative z-10">Get Started Free</span>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-amber-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            </button>

            <button
              className="group relative px-6 py-4 text-base font-medium tracking-wide text-white/80 transition-all duration-300 hover:text-white cursor-pointer flex items-center gap-2"
            >
              <span>Learn More</span>
              <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div
          ref={featuresRef}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto w-full"
        >
          {[
            { icon: "📤", title: "CSV Upload", desc: "Bulk import contacts" },
            { icon: "✨", title: "Clean Bot", desc: "Fill missing data" },
            { icon: "🪄", title: "Standardize", desc: "Fix formats" },
            { icon: "📊", title: "Audit Report", desc: "Visual insights" },
          ].map((feature, idx) => (
            <div
              key={idx}
              className="group p-5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:scale-105"
            >
              <span className="text-2xl mb-3 block">{feature.icon}</span>
              <h3 className="font-medium text-white/90 mb-1">{feature.title}</h3>
              <p className="text-sm text-white/50">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom Stats */}
        <div className="mt-16 flex items-center justify-center gap-8 text-center">
          <div>
            <p className="text-2xl font-semibold text-white">100%</p>
            <p className="text-xs text-white/50 mt-1">Data Completeness</p>
          </div>
          <div className="w-px h-10 bg-white/20"></div>
          <div>
            <p className="text-2xl font-semibold text-white">Batch</p>
            <p className="text-xs text-white/50 mt-1">Processing</p>
          </div>
          <div className="w-px h-10 bg-white/20"></div>
          <div>
            <p className="text-2xl font-semibold text-white">Secure</p>
            <p className="text-xs text-white/50 mt-1">API Integration</p>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <span className="text-xs text-white/40">Scroll</span>
        <svg className="w-5 h-5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </div>
  );
}
