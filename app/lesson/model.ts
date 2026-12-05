import type { Atlas, SceneState } from "../anatomy";
import { organs, scenes, sceneAt, type Organ } from "./content";
export type LessonView = {
  state: SceneState;
  labels: { name: string; ids: string[]; startPart?: string; anchor?: [number, number, number]; side?: 'left'|'right' }[];
  focus?: {center:[number,number,number]; direction?:[number,number,number]; distance:number; width:number; portraitReserve:number; pinClass:string};
  close: boolean;
  key: number;
  lungSide?: 'left' | 'right';
};
export function lessonView(atlas: Atlas, n: number): LessonView {
  const keys: Organ[] = n < 0 ? ["pancreas"] : scenes[sceneAt(n)].organs;
  const labels = keys.map((k) => ({
    name: organs[k].label,
    ids: atlas.concepts.find((c) => c.id === organs[k].id)!.elements,
  }));
  const close = n < 0 || n === 1 || (n >= 2 && n <= 6);
  return {
    key: n < 0 ? -1 : sceneAt(n),
    close,
    labels,
    state: {
      selected: [...new Set(labels.flatMap((l) => l.ids))],
      visible: close ? [] : ["integumentary"],
      isolate: false,
      explode: 0,
      rotate: false,
      view: "front",
      reset: 0,
    },
  };
}
