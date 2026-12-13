// A frame owns its own transient UI data. No world coordinates live here.
export function createViewport(root) {
  const frames = [root];
  return {
    get active() { return frames.at(-1); },
    get parent() { return frames.at(-2); },
    push(screen) { frames.push(screen); },
    pop() { if (frames.length > 1) frames.pop(); },
    replace(screen) { frames[frames.length - 1] = screen; },
    reset(screen) { frames.splice(0, frames.length, screen); },
  };
}
