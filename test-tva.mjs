// Test du calcul de TVA

const priceCents = 4900; // 49€ en centimes
const vatRate = 0.085;
const priceTtcCents = Math.round(priceCents * (1 + vatRate));

console.log('Masterclass:');
console.log(`  HT: ${(priceCents / 100).toFixed(2)}€`);
console.log(`  TTC: ${(priceTtcCents / 100).toFixed(2)}€`);
console.log(`  TVA: ${((priceTtcCents - priceCents) / 100).toFixed(2)}€`);

const priceHt = 99; // 99€ HT
const priceTtc = Math.round(priceHt * 1.085 * 100); // en centimes

console.log('\nRendez-vous:');
console.log(`  HT: ${(priceHt).toFixed(2)}€`);
console.log(`  TTC: ${(priceTtc / 100).toFixed(2)}€`);
console.log(`  TVA: ${((priceTtc - priceHt * 100) / 100).toFixed(2)}€`);
