export function formatNPR(amount: number): string {
  return `NPR ${Math.round(amount).toLocaleString('en-US')}`;
}
