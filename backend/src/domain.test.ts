import {describe,it,expect} from 'vitest';import{rankOffers,totalStayCost}from'./domain';
const a={hotelId:'x',name:'X',city:'Goa',price:6000,supplier:'Supplier A'},b={...a,supplier:'Supplier B'};
describe('RatePilot pricing rules',()=>{it('selects the lowest rate',()=>expect(rankOffers([{...a,price:7000},b])[0].supplier).toBe('Supplier B'));it('prefers Supplier A on a tie deterministically',()=>expect(rankOffers([b,a])[0].supplier).toBe('Supplier A'));it('calculates total stay cost',()=>expect(totalStayCost(2500,3)).toBe(7500))});
