// Deterministic muted hue per username so avatars are distinguishable.
function hue(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

const Avatar = ({ name, size = 36 }: { name: string; size?: number }) => (
  <span
    className='avatar'
    style={{
      width: size,
      height: size,
      fontSize: size * 0.42,
      background: `hsl(${hue(name)} 30% 88%)`,
      color: `hsl(${hue(name)} 35% 28%)`,
    }}
    aria-hidden
  >
    {name.charAt(0).toUpperCase() || '?'}
  </span>
);

export default Avatar;
