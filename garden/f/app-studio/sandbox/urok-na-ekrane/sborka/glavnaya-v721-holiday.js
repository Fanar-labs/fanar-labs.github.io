/* v7.21: changing Holiday dresses the selected game; only the other filters decide whether it remains eligible. */
let holidayFilterState={grade:st.grade,min:st.min,goal:st.goal,sub:st.sub,hol:st.hol};
const refilter720=refilter;
refilter=function(){
  const old=holidayFilterState,holidayChanged=st.hol!==old.hol;
  const otherFiltersUnchanged=st.grade===old.grade&&st.min===old.min&&st.goal===old.goal&&st.sub===old.sub;
  const keep=holidayChanged&&otherFiltersUnchanged?cur:null;
  holidayFilterState={grade:st.grade,min:st.min,goal:st.goal,sub:st.sub,hol:st.hol};
  refilter720();
  if(keep&&list.includes(keep)){cur=keep;draw()}
};
