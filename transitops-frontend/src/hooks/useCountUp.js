import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

export function useCountUp(target = 0, { duration = 1.2, delay = 0, decimals = 0 } = {}) {
  const [value, setValue] = useState(0);
  const proxy = useRef({ val: 0 });

  useEffect(() => {
    const obj = proxy.current;
    const tween = gsap.to(obj, {
      val: target,
      duration,
      delay,
      ease: "power2.out",
      onUpdate: () => setValue(Number(obj.val.toFixed(decimals))),
    });
    return () => tween.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return value;
}
