// Anne 小鸟助手：翠鸟风格的扁平矢量吉祥物（青蓝背羽 + 橙色胸腹）
export default function Anne({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" role="img" aria-label="Anne 小鸟助手">
      {/* 脚 */}
      <path d="M40 80 L40 89 M36 89 L44 89" stroke="#F0A050" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M56 80 L56 89 M52 89 L60 89" stroke="#F0A050" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* 身体 */}
      <circle cx="48" cy="52" r="30" fill="#22B8CF" />
      {/* 肚皮 */}
      <ellipse cx="48" cy="66" rx="19" ry="14" fill="#F7C873" />
      {/* 翅膀 */}
      <ellipse cx="19" cy="50" rx="7" ry="15" fill="#1AA8BD" transform="rotate(-18 19 50)" />
      <ellipse cx="77" cy="50" rx="7" ry="15" fill="#1AA8BD" transform="rotate(18 77 50)" />
      {/* 眼睛 */}
      <circle cx="37" cy="39" r="7.5" fill="#ffffff" />
      <circle cx="59" cy="39" r="7.5" fill="#ffffff" />
      <circle cx="38.5" cy="40" r="3.6" fill="#1F2937" />
      <circle cx="60.5" cy="40" r="3.6" fill="#1F2937" />
      <circle cx="39.5" cy="38.5" r="1.4" fill="#ffffff" />
      <circle cx="61.5" cy="38.5" r="1.4" fill="#ffffff" />
      {/* 嘴 */}
      <path d="M43 46 L53 46 L48 55 Z" fill="#F0A050" />
      {/* 腮红 */}
      <circle cx="29" cy="49" r="4" fill="#F0A050" opacity="0.55" />
      <circle cx="67" cy="49" r="4" fill="#F0A050" opacity="0.55" />
    </svg>
  );
}
