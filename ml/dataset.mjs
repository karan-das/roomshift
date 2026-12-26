// Original synthetic examples written for this prototype. No personal data.
export const training={
  lift_outage:[
    'the lift has stopped working','elevator is out of service','lift broken upstairs','the elevator failed','elevator is stuck and unavailable','lift is not working','elevator breakdown between floors','lift fault is preventing accessibility','elevator needs repair','lift outage affects the upstairs exam','the elevator has gone offline','lift unavailable for wheelchair users','lift is out of order','mechanical failure in the elevator','the lift is down','lift doors will not open','the elevator stopped running','lift disabled for maintenance','elevator cannot be used today','lift is बंद है','लिफ्ट खराब है','लिफ्ट काम नहीं कर रही','lift kharab hai','lift kaam nahi kar rahi'
  ],
  lift_restored:[
    'the elevator has been repaired','lift is working again','the elevator is back in service','lift fault resolved','the elevator is operational','lift has resumed service','lift repair complete','elevator available again','lift reopened','elevator has been fixed','lift is now working','lift returned to normal','lift no longer out of service','लिफ्ट ठीक हो गई','lift theek ho gayi'
  ],
  unclear:[
    'hello there','show me the schedule','what time is it','the projector needs repair','the lights are broken','students need a new timetable','the wifi is not working','a room needs cleaning','the exam starts later','the door is stuck','the printer stopped working','what rooms are available','maybe there is a problem','book a room','cancel the exam','change the subject','the roof is leaking','the fire alarm is ringing','someone needs support','we have a maintenance meeting','what is the weather','the stairs are blocked','the elevator might fail tomorrow','is the lift working','do not change the schedule','no incident reported'
  ]
};
export const holdout=[
 ['elevator stopped working before the exam','lift_outage'],['lift out of service today','lift_outage'],['the lift is broken and cannot run','lift_outage'],['our elevator is unavailable','lift_outage'],['lift kharab hai exam upstairs','lift_outage'],
 ['the repaired elevator is now operational','lift_restored'],['lift is fixed and working again','lift_restored'],['the elevator has reopened','lift_restored'],
 ['the projector stopped running','unclear'],['hello please show schedule','unclear'],['there is an issue with wifi','unclear'],['book a maintenance meeting','unclear']
];
