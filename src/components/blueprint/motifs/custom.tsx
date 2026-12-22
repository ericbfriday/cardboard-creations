import { Center, Cut, Face, Fold, Hidden, NotToScale, Sheet, Tag, circle, ellipse } from '../kit';

const BUMPS = Array.from({ length: 4 }, () => 'a16.5 10 0 0 1 33 0').join('');
const CARTON = `M170 168V108${BUMPS}V168z`;
const DIMPLES = [0, 1, 2, 3].map((i) => circle(186.5 + i * 33, 140, 7)).join('');

/** Default sketch for custom cards: the three recycling-bin materials themselves. */
export function CustomMaterials() {
  return (
    <Sheet title="Blueprint sketch of recycling-bin materials: an opened shipping box, a paper towel tube and an egg carton">
      {/* shipping box, flaps opened outward on scored hinges */}
      <Face d="M36 96 14 80 64 58 86 74zM136 96 158 80 108 58 86 74z" fillOpacity="0.2" />
      <Face d="M36 96l50-22 50 22-50 22z" fillOpacity="0.26" />
      <Face d="M36 96v50l50 22v-50zM136 96v50l-50 22v-50z" />
      <Cut d="M36 96 14 80 64 58 86 74M136 96 158 80 108 58 86 74" />
      <Cut d="M36 96 86 74l50 22-50 22zM36 96v50l50 22v-50M136 96v50l-50 22v-50" />
      <Fold d="M36 96l50-22 50 22" />
      <Center d="M86 50v120" />
      {/* paper towel tube */}
      <Face d="M186 52h116v24H186z" />
      <Cut d="M186 52h116M186 76h116" />
      <Cut d={`${ellipse(186, 64, 6, 12)} ${ellipse(302, 64, 6, 12)} ${ellipse(186, 64, 3.2, 7.5)}`} />
      {/* egg carton */}
      <Face d={CARTON} />
      <Cut d={CARTON} />
      <Hidden d={DIMPLES} />
      <Tag x={20} y={194}>
        SHIPPING BOX
      </Tag>
      <Tag x={244} y={40} anchor="middle">
        PAPER TOWEL TUBE
      </Tag>
      <Tag x={176} y={192}>
        EGG CARTON
      </Tag>
      <NotToScale />
    </Sheet>
  );
}
