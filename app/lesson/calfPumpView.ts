import type {LessonView} from './model';
import {calfFocus, calfRoute, soleusAnchor} from './calfLandmarks';
import {CALF_KEY, CALF_VEIN, SOLEUS, valves} from './calfPump';

export const calfView:LessonView = {
  key:CALF_KEY, close:true, focus:calfFocus,
  state:{visible:['integumentary'],selected:[SOLEUS,CALF_VEIN],isolate:false,explode:0,rotate:false,reset:0,view:'front'},
  labels:[
    {name:'左比目鱼肌',ids:[SOLEUS],anchor:soleusAnchor,side:'left',startPart:SOLEUS},
    {name:'近心瓣',ids:[CALF_VEIN],anchor:calfRoute(valves.heart),side:'right'},
    {name:'足侧瓣',ids:[CALF_VEIN],anchor:calfRoute(valves.foot),side:'right'},
  ],
};
