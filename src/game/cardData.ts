export const generateCards = (pairCount: number) => {
  const allIcons = [
    "🍎","🍌","🍇","🍒","🥝","🍍",
    "🍉","🍓","🥥","🥕","🌽","🥑"
  ];

  const icons = allIcons.slice(0, pairCount);

  return [...icons, ...icons]
    .map((icon, index) => ({
      id: index,
      icon,
      isFlipped: false,
      isMatched: false,
    }))
    .sort(() => Math.random() - 0.5);
};