import MicturitionHUD from './MicturitionHUD';
import {MICTURITION_END, MICTURITION_TITLE, micturitionConcepts, micturitionView, startsMicturition} from './micturition';
import SpleenHUD from './SpleenHUD';
import {SPLEEN_END, SPLEEN_TITLE, spleenConcepts, spleenView, startsSpleen} from './spleenFilter';
import HemostasisHUD from './HemostasisHUD';
import {HEMOSTASIS_END, HEMOSTASIS_TITLE, arteryConcepts, hemostasisView, startsHemostasis} from './hemostasis';
import UreterHUD from './UreterHUD';
import {URETER_END, URETER_TITLE, ureterConcepts, ureterView, startsUreter} from './ureteralPeristalsis';
import ThymusHUD from './ThymusHUD';
import {THYMUS_END, THYMUS_TITLE, thymusConcepts, thymusView, startsThymus} from './thymusSelection';
import MucociliaryHUD from './MucociliaryHUD';
import {MUCO_END, MUCO_TITLE, mucoConcepts, mucoView, startsMuco} from './mucociliaryClearance';
import LacrimalHUD from './LacrimalHUD';
import {TEAR_END, TEAR_TITLE, startsTear, tearConcepts, tearView} from './lacrimalDrainage';
import CsfHUD from './CsfHUD';
import {CSF_END, CSF_TITLE, csfConcepts, csfView, startsCsf} from './csfCirculation';
import CoronaryHUD from './CoronaryHUD';
import {CORONARY_END, CORONARY_TITLE, coronaryConcepts, coronaryView, startsCoronary} from './coronaryCirculation';
import ColonHUD from './ColonHUD';
import {COLON_END, COLON_TITLE, colonConcepts, colonView, startsColon} from './largeIntestine';
import PortalHUD from './PortalHUD';
import {PORTAL_END, PORTAL_TITLE, portalConcepts, portalView, startsPortal} from './portalCirculation';
import SpermHUD from './SpermHUD';
import {SPERM_END, SPERM_TITLE, spermConcepts, spermView, startsSperm} from './spermTransport';
import SalivaHUD from './SalivaHUD';
import {SALIVA_END, SALIVA_TITLE, salivaConcepts, salivaView, startsSaliva} from './salivaSecretion';
import RetinaHUD from './RetinaHUD';
import {RETINA_END, RETINA_TITLE, retinaConcepts, retinaView, startsRetina} from './retinaSignal';
import RaasHUD from './RaasHUD';
import {RAAS_END, RAAS_TITLE, raasConcepts, raasView, startsRaas} from './raas';
import VitaminDHUD from './VitaminDHUD';
import {VITD_END, VITD_TITLE, vitdConcepts, vitdView, startsVitd} from './vitaminD';
import GastricHUD from './GastricHUD';
import {GASTRIC_END, GASTRIC_TITLE, gastricConcepts, gastricView, startsGastric} from './gastricAcid';
import JejunalHUD from './JejunalHUD';
import {JEJUNAL_END, JEJUNAL_TITLE, jejunalConcepts, jejunalView, startsJejunal} from './jejunalGlucose';
import SaltatoryHUD from './SaltatoryHUD';
import {FRONTAL_NERVE, SALTATORY_END, SALTATORY_TITLE, saltatoryView} from './saltatoryConduction';
import GlottalOpeningHUD from './GlottalOpeningHUD';
import {GLOTTAL_END, GLOTTAL_TITLE, glottalView, startsGlottal, glottalConcepts} from './glottalOpening';
import CalfPumpHUD from './CalfPumpHUD';
import {CALF_END, CALF_TITLE, SOLEUS} from './calfPump';
import {calfView} from './calfPumpView';
import BileHUD from './BileHUD';
import CardiacCycleHUD from './CardiacCycleHUD';
import PupilReflexHUD from './PupilReflexHUD';
import TidalBreathHUD from './TidalBreathHUD';
import CortisolHUD from './CortisolFeedbackHUD';
import EsophagealWaveHUD from './EsophagealWaveHUD';
import LensAccommodationHUD from './LensAccommodationHUD';
import {LEFT_LENS, LENS_END, LENS_TITLE, lensView} from './lensAccommodation';
import { ESOPHAGUS,SWALLOW_END,SWALLOW_TITLE,swallowView } from './esophagealWave';
import { BILE_END,BILE_TITLE,GALLBLADDER,GALLBLADDER_CONCEPT,bileView } from './bile';
import { CYCLE_END,CYCLE_TITLE,cardiacConcepts,cycleView,startsCardiacCycle } from './cardiacCycle';
import { PUPIL_END,PUPIL_TITLE,RIGHT_IRIS,pupilConcepts,pupilView } from './pupillaryReflex';
import { BREATH_END,BREATH_TITLE,DIAPHRAGM,breathView } from './tidalBreath';
import { HPA_END,HPA_TITLE,adrenalConcepts,hpaView,startsHpa } from './cortisolFeedback';

// A single source of truth for fixed-view organ lessons. The legacy lung default remains the oxygen-transport course.
export const focusedIds=['bile','cardiac-cycle','pupillary-reflex','tidal-breath','cortisol-feedback','esophageal-wave','lens-accommodation','calf-muscle-pump','glottal-opening','saltatory-conduction','jejunal-glucose','gastric-acid','micturition','spleen-filter','hemostasis','ureteral-peristalsis','thymus-selection','mucociliary-clearance','lacrimal-drainage','csf-circulation','coronary-circulation','colon-segmentation','portal-circulation','sperm-transport','saliva-secretion','retina-signal','raas','vitamin-d'] as const;
export type FocusedId=typeof focusedIds[number];
export const isFocusedId=(id:string|null):id is FocusedId=>focusedIds.some(k=>k===id);
export const focusedCourses={
  bile:{view:bileView,end:BILE_END,title:BILE_TITLE,detail:'胆汁乳化与胰脂肪酶水解',css:'bile-lesson',HUD:BileHUD,
    starts:(id:string)=>id===GALLBLADDER,concept:(id:string)=>id===GALLBLADDER_CONCEPT},
  'cardiac-cycle':{view:cycleView,end:CYCLE_END,title:CYCLE_TITLE,detail:'左心室心动周期',css:'cycle-lesson',HUD:CardiacCycleHUD,
    starts:startsCardiacCycle,concept:(id:string)=>cardiacConcepts.has(id)},
  'pupillary-reflex':{view:pupilView,end:PUPIL_END,title:PUPIL_TITLE,detail:'右眼对光反射',css:'pupil-lesson',HUD:PupilReflexHUD,
    starts:(id:string)=>id===RIGHT_IRIS,concept:(id:string)=>pupilConcepts.has(id)},
  'tidal-breath':{view:breathView,end:BREATH_END,title:BREATH_TITLE,detail:'一次平静呼吸',css:'breath-lesson',HUD:TidalBreathHUD,
    starts:(id:string)=>id===DIAPHRAGM,concept:(id:string)=>id==='FMA13295'},
  'cortisol-feedback':{view:hpaView,end:HPA_END,title:HPA_TITLE,detail:'皮质醇负反馈',css:'hpa-lesson',HUD:CortisolHUD,
    starts:startsHpa,concept:(id:string)=>adrenalConcepts.has(id)},
  'esophageal-wave':{view:swallowView,end:SWALLOW_END,title:SWALLOW_TITLE,detail:'食管蠕动',css:'swallow-lesson',HUD:EsophagealWaveHUD,
    starts:(id:string)=>id===ESOPHAGUS,concept:(id:string)=>id==='FMA7131'},
  'lens-accommodation':{view:lensView,end:LENS_END,title:LENS_TITLE,detail:'晶状体近物调节',css:'lens-lesson',HUD:LensAccommodationHUD,
    starts:(id:string)=>id===LEFT_LENS,concept:(id:string)=>id==='FMA58243'||id==='FMA58241'},
  'calf-muscle-pump':{view:calfView,end:CALF_END,title:CALF_TITLE,detail:'小腿肌泵',css:'calf-lesson',HUD:CalfPumpHUD,
    starts:(id:string)=>id===SOLEUS,concept:(id:string)=>id==='FMA22559'||id==='FMA44339'},
  'glottal-opening':{view:glottalView,end:GLOTTAL_END,title:GLOTTAL_TITLE,detail:'吸气时的声门外展',css:'glottal-lesson',HUD:GlottalOpeningHUD,
    starts:startsGlottal,concept:(id:string)=>glottalConcepts.has(id)},
  'saltatory-conduction':{view:saltatoryView,end:SALTATORY_END,title:SALTATORY_TITLE,detail:'有髓纤维的跳跃式传导',css:'saltatory-lesson',HUD:SaltatoryHUD,
    starts:(id:string)=>id===FRONTAL_NERVE,concept:(id:string)=>id==='FMA52640'||id==='FMA52638'},
  'jejunal-glucose':{view:jejunalView,end:JEJUNAL_END,title:JEJUNAL_TITLE,detail:'葡萄糖跨上皮吸收',css:'jejunal-lesson',HUD:JejunalHUD,
    starts:startsJejunal,concept:(id:string)=>jejunalConcepts.has(id)},
  'gastric-acid':{view:gastricView,end:GASTRIC_END,title:GASTRIC_TITLE,detail:'胃酸分泌与碱潮',css:'gastric-lesson',HUD:GastricHUD,
    starts:startsGastric,concept:(id:string)=>gastricConcepts.has(id)},
  micturition:{view:micturitionView,end:MICTURITION_END,title:MICTURITION_TITLE,detail:'排尿反射与膀胱排空',css:'micturition-lesson',HUD:MicturitionHUD,
    starts:startsMicturition,concept:(id:string)=>micturitionConcepts.has(id)},
  'spleen-filter':{view:spleenView,end:SPLEEN_END,title:SPLEEN_TITLE,detail:'脾脏滤血与衰老红细胞清除',css:'spleen-lesson',HUD:SpleenHUD,
    starts:startsSpleen,concept:(id:string)=>spleenConcepts.has(id)},
  hemostasis:{view:hemostasisView,end:HEMOSTASIS_END,title:HEMOSTASIS_TITLE,detail:'止血三联反应',css:'hemostasis-lesson',HUD:HemostasisHUD,
    starts:startsHemostasis,concept:(id:string)=>arteryConcepts.has(id)},
  'ureteral-peristalsis':{view:ureterView,end:URETER_END,title:URETER_TITLE,detail:'输尿管蠕动与膀胱入口',css:'ureter-lesson',HUD:UreterHUD,
    starts:startsUreter,concept:(id:string)=>ureterConcepts.has(id)},
  'thymus-selection':{view:thymusView,end:THYMUS_END,title:THYMUS_TITLE,detail:'胸腺内的 T 细胞筛选',css:'thymus-lesson',HUD:ThymusHUD,
    starts:startsThymus,concept:(id:string)=>thymusConcepts.has(id)},
  'mucociliary-clearance':{view:mucoView,end:MUCO_END,title:MUCO_TITLE,detail:'气管黏液纤毛清除',css:'muco-lesson',HUD:MucociliaryHUD,
    starts:startsMuco,concept:(id:string)=>mucoConcepts.has(id)},
  'lacrimal-drainage':{view:tearView,end:TEAR_END,title:TEAR_TITLE,detail:'泪液引流与鼻泪管',css:'tear-lesson',HUD:LacrimalHUD,
    starts:startsTear,concept:(id:string)=>tearConcepts.has(id)},
  'csf-circulation':{view:csfView,end:CSF_END,title:CSF_TITLE,detail:'脑脊液的生成、循环与回流',css:'csf-lesson',HUD:CsfHUD,
    starts:startsCsf,concept:(id:string)=>csfConcepts.has(id)},
  'coronary-circulation':{view:coronaryView,end:CORONARY_END,title:CORONARY_TITLE,detail:'冠状动脉的供血与静脉回流',css:'coronary-lesson',HUD:CoronaryHUD,
    starts:startsCoronary,concept:(id:string)=>coronaryConcepts.has(id)},
  'colon-segmentation':{view:colonView,end:COLON_END,title:COLON_TITLE,detail:'结肠的分节与粪便成形',css:'colon-lesson',HUD:ColonHUD,
    starts:startsColon,concept:(id:string)=>colonConcepts.has(id)},
  'portal-circulation':{view:portalView,end:PORTAL_END,title:PORTAL_TITLE,detail:'门静脉循环与肝脏首过',css:'portal-lesson',HUD:PortalHUD,
    starts:startsPortal,concept:(id:string)=>portalConcepts.has(id)},
  'sperm-transport':{view:spermView,end:SPERM_END,title:SPERM_TITLE,detail:'精子成熟与输送路径',css:'sperm-lesson',HUD:SpermHUD,
    starts:startsSperm,concept:(id:string)=>spermConcepts.has(id)},
  'saliva-secretion':{view:salivaView,end:SALIVA_END,title:SALIVA_TITLE,detail:'唾液分泌与淀粉消化',css:'saliva-lesson',HUD:SalivaHUD,
    starts:startsSaliva,concept:(id:string)=>salivaConcepts.has(id)},
  'retina-signal':{view:retinaView,end:RETINA_END,title:RETINA_TITLE,detail:'视网膜感光与视神经传导',css:'retina-lesson',HUD:RetinaHUD,
    starts:startsRetina,concept:(id:string)=>retinaConcepts.has(id)},
  raas:{view:raasView,end:RAAS_END,title:RAAS_TITLE,detail:'肾素-血管紧张素-醛固酮与血压',css:'raas-lesson',HUD:RaasHUD,
    starts:startsRaas,concept:(id:string)=>raasConcepts.has(id)},
  'vitamin-d':{view:vitdView,end:VITD_END,title:VITD_TITLE,detail:'维生素D活化与钙吸收',css:'vitd-lesson',HUD:VitaminDHUD,
    starts:startsVitd,concept:(id:string)=>vitdConcepts.has(id)},
};
