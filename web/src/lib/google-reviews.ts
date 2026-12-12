// Places API returns a limited, Google-selected set of reviews, not a complete feed.
export type GoogleReview = { author: string; authorUri: string; text: string; rating: number; time: string; relative: string };
export async function googleReviews(): Promise<{reviews: GoogleReview[]; placeId: string} | null> {
 const key=process.env.GOOGLE_PLACES_API_KEY, placeId=process.env.GOOGLE_PLACE_ID;
 if (!key || !placeId || !/^[A-Za-z0-9_-]{1,200}$/.test(placeId)) return null;
 try {
  const response=await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=th`, {headers:{'X-Goog-Api-Key':key,'X-Goog-FieldMask':'reviews'}, next:{revalidate:3600}, signal:AbortSignal.timeout(5000)});
  if(!response.ok) return null;
  const data=await response.json();
  const reviews: GoogleReview[] = (Array.isArray(data.reviews)?data.reviews:[]).slice(0,5).map((r: {authorAttribution?:{displayName?:string;uri?:string};text?:{text?:string};rating?:number;publishTime?:string;relativePublishTimeDescription?:string})=>({author:r.authorAttribution?.displayName || 'ผู้ใช้ Google',authorUri:r.authorAttribution?.uri || '',text:r.text?.text || '',rating:Number(r.rating)||0,time:r.publishTime || '',relative:r.relativePublishTimeDescription || ''}));
  reviews.sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
  return {reviews,placeId};
 } catch { return null; }
}
