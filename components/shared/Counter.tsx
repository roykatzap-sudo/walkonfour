/** מספר מתוך נתוני האתר. מוצג מיד בערך האמיתי: ספירה מ-0 הציגה "0 גינות" עד שהמספר נכנס למסך,
    וגם למי שהעמוד שלו לא סיים להיטען. */
export function Counter({ to }: { to: number }) {
  return <em>{to.toLocaleString('he-IL')}</em>
}
