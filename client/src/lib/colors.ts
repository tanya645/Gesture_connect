// Avatar gradient colors for child profiles
export const avatarColors = {
  purple: "from-purple-400 to-purple-600",
  blue: "from-blue-400 to-blue-600",
  green: "from-green-400 to-green-600",
  pink: "from-pink-400 to-pink-600",
  orange: "from-orange-400 to-orange-600",
  teal: "from-teal-400 to-teal-600",
  red: "from-red-400 to-red-600",
  yellow: "from-yellow-400 to-yellow-600",
} as const;

export type AvatarColor = keyof typeof avatarColors;

export function getAvatarGradient(color: string): string {
  return avatarColors[color as AvatarColor] || avatarColors.purple;
}
