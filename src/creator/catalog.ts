import {hairNames,eyeNames,noseNames,mouthNames,hornNames} from './IdentityArt';
import {tailNames,outfitNames,accessoryNames,accessoryGroups,trouserOutfits} from './WardrobeArt';
import {bodyNames,poseNames} from './Avatar';
import type { ColorKey } from './model';

type Entry={
  readonly label:string;
  readonly options:readonly string[];
  readonly layers:readonly string[];
  readonly artModule:'Avatar.tsx'|'IdentityArt.tsx'|'WardrobeArt.tsx';
  readonly colors:readonly ColorKey[];
  readonly thumbnail:'body'|'portrait';
};
export const catalog={
  body:{label:'Tipo de Corpo',options:bodyNames,layers:['body','legs','arms'],artModule:'Avatar.tsx',colors:['skin'],thumbnail:'body'},
  pose:{label:'Pose',options:poseNames,layers:['rig'],artModule:'Avatar.tsx',colors:[],thumbnail:'body'},
  hair:{label:'Cabelo',options:hairNames,layers:['back','front'],artModule:'IdentityArt.tsx',colors:['hairColor'],thumbnail:'portrait'},
  eyes:{label:'Olhos',options:eyeNames,layers:['face'],artModule:'IdentityArt.tsx',colors:['eyeColor'],thumbnail:'portrait'},
  nose:{label:'Nariz',options:noseNames,layers:['face'],artModule:'IdentityArt.tsx',colors:[],thumbnail:'portrait'},
  mouth:{label:'Boca',options:mouthNames,layers:['face'],artModule:'IdentityArt.tsx',colors:[],thumbnail:'portrait'},
  horns:{label:'Chifres',options:hornNames,layers:['horns'],artModule:'IdentityArt.tsx',colors:['hornColor'],thumbnail:'portrait'},
  tail:{label:'Cauda',options:tailNames,layers:['tail'],artModule:'WardrobeArt.tsx',colors:['tailColor'],thumbnail:'body'},
  outfit:{label:'Roupas',options:outfitNames,layers:['torso','skirt','sleeve','leg'],artModule:'WardrobeArt.tsx',colors:['main','trim'],thumbnail:'body'},
  accessories:{label:'Acessórios',options:accessoryNames,layers:['faceAccessories','torsoAccessories'],artModule:'WardrobeArt.tsx',colors:[],thumbnail:'portrait'},
} as const satisfies Record<string,Entry>;
export const outfitParts=['top','bottom','dress','skirt','shoes','cape'] as const;
const trousers=new Set<number>(trouserOutfits);
export const outfitManifest=outfitNames.map((name,id)=>({
  id,name,category:'outfit' as const,
  parts:trousers.has(id)?['top','bottom','shoes'] as const:['dress','skirt','shoes'] as const,
}));
export {accessoryGroups};
