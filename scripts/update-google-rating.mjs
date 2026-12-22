// Updates google_rating / google_reviews in src/data/site.json from Google Places API (New).
// Runs in GitHub Actions (see .github/workflows/google-rating.yml). Needs secret GOOGLE_PLACES_KEY.
import fs from 'node:fs';
const key = process.env.GOOGLE_PLACES_KEY;
if (!key) { console.log('No GOOGLE_PLACES_KEY set; skipping.'); process.exit(0); }
const file = 'src/data/site.json';
const site = JSON.parse(fs.readFileSync(file, 'utf8'));
const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Goog-Api-Key': key,
    'X-Goog-FieldMask': 'places.id,places.displayName,places.rating,places.userRatingCount',
  },
  body: JSON.stringify({
    textQuery: 'CHANUN Clinic Sukhumvit 61 Bangkok',
    locationBias: { circle: { center: { latitude: 13.7232174, longitude: 100.5837644 }, radius: 500 } },
    pageSize: 3,
  }),
});
if (!res.ok) { console.error('Places API error', res.status, await res.text()); process.exit(1); }
const data = await res.json();
const place = (data.places || []).find((p) => /chanun/i.test(p.displayName?.text || ''));
if (!place || !place.rating || !place.userRatingCount) { console.error('Clinic not found in results', JSON.stringify(data)); process.exit(1); }
const rating = place.rating.toFixed(1);
const count = String(place.userRatingCount);
console.log(`Google: ${rating} from ${count} reviews (${place.id})`);
if (site.google_rating === rating && site.google_reviews === count) { console.log('No change.'); process.exit(0); }
const text = fs.readFileSync(file, 'utf8')
  .replace(/("google_rating":\s*")[^"]*(")/, `$1${rating}$2`)
  .replace(/("google_reviews":\s*")[^"]*(")/, `$1${count}$2`);
fs.writeFileSync(file, text);
console.log('Updated site.json');
