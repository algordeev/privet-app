// The sky behind home's robot follows the time of day on the phone's own clock (approved 2026-12-30).
// Fixed hours rather than the real sunset, which would need the learner's location.
export type SkyPeriod='morning'|'day'|'evening'|'night';
export function skyPeriod(hour:number):SkyPeriod{
 return hour<5||hour>=21?'night':hour<11?'morning':hour<17?'day':'evening';
}
// iOS's clock and battery must turn white over anything dark in the light theme: the night sky, and the
// evening's riverbank once the sky has scrolled away. Everywhere else they follow the theme.
// Profile's sky scrolls away to its light page instead of the riverbank.
export const skyStatusBar=(period:SkyPeriod,pastSky:boolean,ground:'bank'|'page'='bank'):'light'|'default'=>{
 if(pastSky&&ground==='page')return 'default';
 return period==='night'||(period==='evening'&&pastSky)?'light':'default';
};
