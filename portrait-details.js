// Shared by the pixel artists and the observer.
export const cypressBend=({design,side})=>[4,15,1,3,10,8][design]*side;
export const shelfCount=({design})=>2+design%2;
export const copseLights=({design})=>4+design%3;
