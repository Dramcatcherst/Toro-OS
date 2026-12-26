import React from 'react';
import V18SchedulePanel from './v18-schedule-panel';
import {V18Shell} from './v18-shell';

export default function V18SchedulePage({query}:{query:Record<string,string|string[]|undefined>}){
  return <V18Shell current="schedule" title="Mi horario"><V18SchedulePanel query={query}/></V18Shell>;
}
