import type {Offer} from './workflows';
export function rankOffers(offers:Offer[]):Offer[]{return [...offers].sort((a,b)=>a.price-b.price||(a.supplier===b.supplier?0:a.supplier==='Supplier A'?-1:1))}
export function totalStayCost(nightly:number,nights:number):number{return nightly*Math.max(0,nights)}
