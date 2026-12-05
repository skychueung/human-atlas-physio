import Net from '../app/lesson/Network';
import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import Home from '../app/page';
import Lesson from '../app/lesson/Lesson';
import '../app/globals.css';
function ProcessViewer(){
 const [step,go]=useState(-1);
 return <main className="standalone-process"><Lesson n={step} go={go} exit={()=>location.assign('/')} /></main>;
}
createRoot(document.getElementById('root')!).render(new URLSearchParams(location.search).get('view')==='glucose'?<Net/>:new URLSearchParams(location.search).get('view')==='cell'?<ProcessViewer/>:<Home/>);

