/* Docs Hub seed templates. Loaded once on first run; your edits are never overwritten.
   Generic templates only: no personal data (your name and designation live in Settings on the device). */
"use strict";
const DH_SEED_VERSION=2;

const SEED_MAIL={
  cats:['Leave','Purchasing','HR','Head Office'],
  drafts:[
    {cat:'Leave',title:'Casual staff vacation, replacement request',
     subject:'{{Property}} – Vacation Leave & Replacement Request: {{Staff name}}',
     body:'Dear {{HR name}},\nGood day.\n\nKindly note that {{Staff name}} ({{Vendor}} casual) has requested vacation leave from {{Start date}} to {{End date}}. He is expected to resume duty on {{Return date}}.\n\nAs this period may affect daily operations and area coverage, I kindly request your support in arranging a suitable replacement during his absence to ensure continuity of work. Kindly coordinate with the vendor for the same.\n\nThank you for your support.'},
    {cat:'Leave',title:'My annual leave request',
     subject:'Annual Leave Request – {{Start date}} to {{End date}}',
     body:'Dear {{Name}},\nGreetings of the day.\n\nI would like to request annual leave from {{Start date}} to {{End date}} ({{Number of days}} days), and I plan to resume duty on {{Return date}}.\n\nI will brief my team and ensure all ongoing works are covered during my absence. I kindly request your approval.\n\nThank you for your support.'},
    {cat:'Purchasing',title:'Purchase request',
     subject:'Purchase Request – {{Item or project}}',
     body:'Dear {{Name}},\nGreetings of the day.\n\nI would like to request your support in arranging the purchase of {{Items}}, required for {{Purpose and location}}. All the required details are in the attached document.\n\nI kindly request your support in processing this purchase at the earliest, so we can proceed without delay.\n\nThank you for your support.'},
    {cat:'Purchasing',title:'New article code request',
     subject:'New Article Code Request – {{Article name}}',
     body:'Dear {{Name}},\nGreetings of the day.\n\nI would like to request your support in creating a new article code for the item below, required for {{Purpose}}.\n\nArticle name: {{Article name}}\nBase unit: {{Base unit}}\nPacking size: {{Packing size}}\nItem group: {{Item group}}\nCost / Revenue / Store: {{Cost, Revenue or Store}}\n\nThe MC Article Inclusion Form is attached.\n\nPlease let me know if you need any further details from my side.\n\nThank you for your support.'},
    {cat:'HR',title:'Replacement follow-up',
     subject:'{{Property}} – Follow-up: {{Position}} Replacement',
     body:'Dear {{HR name}},\nGreetings of the day.\n\nI would like to follow up on the replacement for our {{Position}} {{Staff name}} ({{Vendor}} casual), whose last working day was {{Last working day}}.\n\nWe were expecting a replacement by {{Expected date}}, but it has not been arranged yet. I understand these things are not always easy to arrange.\n\nSince then, we are finding it difficult to {{Impact}}. I kindly request your support to contact the vendor and check the possibility of arranging a replacement, or a casual cover until one can be found.\n\nThank you for your support, and please let me know if you need any details from my side.'},
    {cat:'HR',title:'General HR request',
     subject:'{{Subject}}',
     body:'Dear {{HR name}},\nGreetings of the day.\n\nI would like to request your support regarding {{Topic}}. {{Details}}\n\nI kindly request your support in arranging this at the earliest.\n\nThank you for your support.'},
    {cat:'Head Office',title:'Update / information',
     subject:'{{Property}} – Update: {{Topic}}',
     body:'Dear {{Name}},\nGood day.\n\nI would like to share a brief update regarding {{Topic}}. {{Details}}\n\nPlease let me know if you need any further information from my side.\n\nThank you for your support.'},
    {cat:'Head Office',title:'Approval request',
     subject:'Approval Request – {{Topic}}',
     body:'Dear {{Name}},\nGreetings of the day.\n\nI would like to request your approval for {{Request}}, required for {{Reason}}. {{Impact if delayed}}\n\nI kindly request your support in approving this at the earliest, so we can proceed without delay.\n\nThank you for your support.'}
  ]
};

const SEED_TOPICS=[
 ['Sustainability','collect waste and dispose correctly'],['Sustainability','apply fertilizer correctly'],['Plant Care','remove weeds safely'],
 ['Sustainability','use mulch around plants'],['Plant Care','replant small plants'],['Plant Care','clean dry leaves'],['Plant Care','do flower bed cleaning'],
 ['Plant Care','use lawn cutting method'],['Plant Care','identify sick plants'],['Plant Care','protect plants from sun'],['Plant Care','do safe pruning basics'],
 ['Plant Care','do coconut tree cleaning'],['Plant Care','remove dead palm leaves'],['Plant Care','check trees for insects'],['Plant Care','support young trees'],
 ['Plant Care','clean tree base area'],['Safety','use ladder safely'],['Safety','report dangerous trees'],['Safety','do storm preparation'],
 ['Safety','clean after wind damage'],['Tools & Equipment','clean and store tools'],['Safety','wear safety equipment correctly'],['Safety','follow basic chemical safety'],
 ['Work Practice','keep pathways clean'],['Guest Service','work safely near guest areas'],['Work Practice','understand daily work plan'],['Work Practice','follow supervisor instructions'],
 ['Work Practice','manage time at work'],['Work Practice','communicate effectively with team'],['Plant Care','do proper watering method'],
 ['Guest Service','greet the guests'],['Guest Service','respond to guest requests in the garden'],['Guest Service','give directions to guests'],
 ['Guest Service','behave when passing guests on pathways'],['Guest Service','handle guest complaints about the garden'],['Guest Service','respect guest privacy near villas'],
 ['Guest Service','maintain grooming and uniform'],['Guest Service','report guest feedback to the supervisor'],['Plant Care','plant and shape hibiscus correctly'],
 ['Plant Care','propagate ferns and groundcovers'],['Plant Care','prepare potting mix and fill pots'],['Plant Care','take and plant cuttings'],
 ['Plant Care','care for newly replanted plants'],['Plant Care','care for salt-tolerant plants near the beach'],['Plant Care','identify nutrient deficiency in plants'],
 ['Plant Care','prevent rhinoceros beetle damage in coconut palms'],['Plant Care','trim hedges evenly'],['Plant Care','maintain lawn edges'],
 ['Plant Care','maintain villa bathroom gardens'],['Safety','operate grass cutters and brush cutters safely'],['Safety','handle fallen coconuts and keep guest areas safe'],
 ['Safety','work safely in hot weather'],['Safety','use first aid and report accidents'],['Tools & Equipment','inspect tools and equipment before use'],
 ['Tools & Equipment','keep the nursery clean and organised'],['Sustainability','make and use compost'],['Sustainability','save water in the garden'],
 ['Sustainability','separate green waste for recycling'],['Work Practice','report completed work with before and after photos'],['Work Practice','hand over work to the next shift']
].map(([cat,t])=>({cat,text:'How to '+t+' as per OXA & OSL Standard'}));

const REVIEW_AREAS=['Job Knowledge','Initiative','Communication Skills','Dependability','Work Organization','Decision Making',"Employee's Overall Evaluation"];
const SEED_BANK={
 permanent:{
  'Job Knowledge':['Has strong knowledge of the work and carries out tasks to the OXA & OSL standard with very little guidance.','Knows the daily work well and completes tasks correctly. Needs occasional guidance on newer or more technical jobs.','Has good basic knowledge of the work and is improving steadily. Regular on-the-job training will build more confidence.'],
  'Initiative':['Often notices what needs to be done and acts without waiting to be told.','Starts work on time and takes action on routine issues. Can be encouraged to suggest ideas more often.','Does the assigned work well. Initiative is growing and will improve with encouragement and clear responsibilities.'],
  'Communication Skills':['Communicates clearly and politely with the supervisor, team and guests, and reports issues promptly.','Communicates well with the team and understands instructions. Can improve by reporting problems earlier.','Communicates adequately and follows instructions. Needs to grow in confidence when speaking with guests and reporting issues.'],
  'Dependability':['Very reliable. Attends regularly, is punctual and completes assigned work without follow-up.','Reliable and punctual. Completes work as assigned with occasional reminders.','Generally dependable. Attendance and punctuality are acceptable and consistency can improve further.'],
  'Work Organization':['Plans tasks well, keeps tools and work areas tidy, and completes jobs on schedule.','Organises daily work well and uses time properly. Can improve planning during busy periods.','Organises work adequately with guidance from the supervisor. Better time planning will improve output.'],
  'Decision Making':['Makes sound decisions within the role and knows when to refer to the supervisor.','Makes sensible decisions on routine work and asks when unsure.','Follows instructions well and is developing the confidence to make simple decisions independently.'],
  "Employee's Overall Evaluation":['A valued team member who performs very well. Recommended for continued employment and further development.','Performs well and is a dependable part of the team. Recommended for continued employment.','Performs well with steady improvement. Recommended for continued employment with continued guidance and training.']
 },
 supervisor:{
  'Job Knowledge':['Has strong technical knowledge of landscaping work and applies the OXA & OSL standard well when guiding the team.','Has good knowledge of the work and standards. Can deepen knowledge in planning, purchasing and record keeping.','Has good practical knowledge and is building the technical and planning knowledge needed for the role.'],
  'Initiative':['Takes the lead in solving issues and improving work areas without waiting for instructions.','Acts on daily issues and supports improvements. Can bring more ideas to the manager.','Completes supervisory duties well. Encouraged to take more initiative in planning and follow-up.'],
  'Communication Skills':['Communicates clearly and politely with the manager, team and other departments, and passes on instructions accurately.','Gives clear instructions to the team and updates the manager well. Can improve written reporting.','Communicates adequately with the team and manager. Clearer and more regular updates will improve coordination.'],
  'Dependability':['Very dependable. Present when needed, follows through on instructions and can be trusted to run the section.','Dependable and punctual. Completes responsibilities with few reminders.','Generally dependable. More consistency in follow-up will strengthen the role.'],
  'Work Organization':['Plans and allocates daily work well, keeps the team productive and the areas well maintained.','Organises the team and daily work well. Can improve planning for busy periods and special projects.','Organises routine work adequately. Better advance planning and task tracking will help.'],
  'Decision Making':['Makes timely, practical decisions for the section and escalates the right issues to the manager.','Makes good decisions on daily work and consults the manager on larger matters.','Makes sound decisions on routine matters. Confidence on bigger decisions is developing.'],
  "Employee's Overall Evaluation":['An excellent supervisor who leads the team well. Recommended for continued employment and further responsibility.','Performs well as a supervisor and is a dependable support to the department. Recommended for continued employment.','Performs well with steady improvement in the role. Recommended for continued employment with continued guidance and training.']
 },
 questions:[
  {q:'1. Training undertaken (internal / external)',opts:['All done.','All required internal training completed, including the daily 15-minute department sessions.','Internal training completed. Attended the daily 15-minute sessions on safety and plant care at the nursery.']},
  {q:'2. Further training / support recommended',opts:['Safety refresher: How to use ladder safely; How to wear safety equipment correctly as per OXA & OSL Standard.','Guest service: How to greet the guests; How to behave when passing guests on pathways as per OXA & OSL Standard.','Plant care: How to identify sick plants; How to identify nutrient deficiency in plants as per OXA & OSL Standard.']},
  {q:'3. Retain the employee and renew the contract? (tick YES)',opts:['YES. Recommended to retain and renew the contract. Performs well and is a valued member of the team.','YES. Recommended to renew the contract with continued training and guidance.','YES. Recommended to renew the contract. Shows steady improvement and good potential.']}
 ]
};
const SCORES=[9,8,7];

const SEED_TRAIN_DEFAULTS={name:'',department:'Ground & Landscaping / HK',designation:'G & L MANAGER',venue:'Nursery',time:'2.00 pm',duration:'15 min'};

/* Photo Log: OXA villa bathroom garden sections (room numbers only) */
const SEED_SECTIONS=[
 ['Sun Rise Beach Villa','444,445,446,447,448,449,450,451,453,454,455,456,457,458,459,460,461,463,464,466'],
 ['Sun Rise Water Villa','501,502,503,504,505,506,507,508,509,510,511,514,515,516,517,518,520,521,522,523,524,526,527,528,529,530,531,532,535,536,537,538,539,543,547,548,549'],
 ['Sun Set Beach Villas','401,402,404,405,406,407,408,409,411,412,413,414,415,416,417,419,422,424,425,426,427,428,429,430,431,432,433,434,436,437,438,441,442'],
 ['Sun Set Water Villa','605,606,607,608,609,610,611,613,614,622,624,628,629,633,634,637,641,642,643,644,646,647,649,651,652,655'],
 ['Ocean View Villa','714,723,730,810,815,842'],
 ['Ocean View Family Villa','713,716,733,736,804,813,829,832']
].map(([name,r])=>({name,rooms:r.split(',')}));
const ACTION_STATUS=['Not Started','In Progress','On Hold','Done'];
