// Rest & Rush: the body model. Values run from -2 to 2, 0 is normal. Directions are real, sizes are simplified.
const TOPICS=[
{n:"Introduction to the ANS",s:"Two nerve teams and their receptors",idea:"Rest nerves save energy. Rush nerves spend it. Most organs listen to both.",things:"receptor"},
{n:"Cholinergic system",s:"How acetylcholine is made, sent and heard",idea:"One messenger, acetylcholine. What it does depends on which receptor hears it.",things:"switch"},
{n:"Cholinergic agents",s:"Drugs that copy or save acetylcholine",idea:"Press the receptor yourself, or stop the enzyme that clears acetylcholine away.",things:"drug"},
{n:"Anticholinergic agents",s:"Drugs that block muscarinic receptors",idea:"Take the rest nerves away and everything dries, widens, slows down inside and beats faster.",things:"drug"},
{n:"Skeletal muscle relaxants",s:"From the nerve-muscle junction to the spinal cord",idea:"You can stop a muscle at the junction, inside the muscle, or up in the spinal cord.",things:"drug"},
{n:"Adrenergic agonists",s:"Drugs that switch on rush receptors",idea:"Know the receptor and you know the drug: α1 squeezes, β1 drives the heart, β2 opens.",things:"drug"},
{n:"α-Adrenergic blockers",s:"Drugs that open vessels and the bladder neck",idea:"Block α1 and squeezed tubes relax: vessels first, bladder neck too.",things:"drug"},
{n:"β-Adrenergic blockers",s:"Drugs that calm the heart, plus glaucoma drops",idea:"Blocking β1 is usually the goal. Blocking β2 is usually the problem.",things:"drug"}
];
// organ: [name, word when low, word when high, sentence going down, sentence going up, ring x, ring y, ring r]
const ORG={
pupil:["Pupil","Small","Wide","Pupils shrink","Pupils widen",200,118,64],
iop:["Eye pressure","Low","High","Eye pressure falls","Eye pressure rises",200,118,64],
saliva:["Mouth","Dry","Watery","Mouth dries up","Mouth waters",200,166,28],
hr:["Pulse","Slow","Fast","Heart slows","Heart speeds up",200,268,30],
bp:["Blood pressure","Low","High","Blood pressure falls","Blood pressure rises",343,90,50],
ves:["Blood vessels","Open","Tight","Vessels open up","Vessels tighten",346,226,48],
air:["Airways","Tight","Open wide","Airways tighten","Airways open",200,246,58],
gut:["Gut","Slow","Busy","Gut slows down","Gut speeds up",200,320,46],
bladder:["Bladder","Holding","Emptying","Bladder holds urine","Bladder empties",200,370,32],
sweat:["Sweat","None","Heavy","Sweating stops","Sweating starts",200,62,48],
heat:["Temperature","Cool","Hot","Body cools down","Body heats up",200,110,92],
muscle:["Muscles","Weak","Tight","Muscles loosen","Muscles pull harder",96,268,42],
brain:["Brain","Slowed","Restless","Brain slows down","Brain speeds up",200,58,50]
};
const WHY={
"M3.pupil":"M3 squeezes the ring muscle of the iris, so the hole gets smaller.","M3.iop":"The ciliary muscle pulls the drain open, so fluid leaves the eye.","M3.saliva":"M3 tells the salivary glands to pour.","M3.air":"M3 squeezes bronchial muscle and adds mucus.","M3.gut":"M3 makes the gut wall squeeze and its gates open.","M3.bladder":"M3 squeezes the bladder wall and relaxes the inner gate.","M3.sweat":"Sweat glands carry muscarinic receptors, even though rush nerves supply them.","M2.hr":"M2 is the brake on the SA node.",
"xM3.pupil":"The ring muscle lets go, so the radial muscle wins.","xM3.saliva":"The glands no longer hear acetylcholine.","xM3.air":"With M3 blocked, bronchial muscle relaxes.","xM3.gut":"The gut wall stops being told to squeeze.","xM3.bladder":"The bladder wall relaxes and urine stays in.","xM3.sweat":"Sweat glands need acetylcholine. Blocked, the skin goes dry.","xM2.hr":"The vagus brake is off, so the heart speeds up.","xM.heat":"No sweat means no cooling, so heat builds up.",
"xM.brain":"It enters the brain. In high doses that means restlessness and confusion.","xMs.brain":"It enters the brain and makes you drowsy. It also quiets motion signals.","ACh.brain":"It enters the brain, so more acetylcholine reaches memory circuits.",
"Nm.muscle":"More signal at the Nm receptor means a stronger pull. Too much makes muscles twitch.","xNm.muscle":"Acetylcholine cannot reach Nm, so the muscle never hears the order to move.","dep.muscle":"It holds the channel open. Muscles twitch once, then cannot fire again.","Nn.mix":"Nn sits in every ganglion and in the adrenal medulla, so rush signals to the heart and vessels rise.","Nn.gut":"The rest ganglia fire too, so the gut gets busy.",
"less.muscle":"Less acetylcholine arrives, so the muscle weakens.","less.saliva":"The glands also run on acetylcholine, so they dry.","less.sweat":"Sweat glands run on acetylcholine as well.",
"RyR.muscle":"Calcium stays locked in its store, so the muscle cannot tighten.","GB.muscle":"GABA-B quiets the nerve cells in the spinal cord that order the spasm.","GB.brain":"The brain has GABA-B receptors too, so drowsiness is common.",
"a1.pupil":"α1 pulls the radial muscle of the iris, so the hole opens.","a1.ves":"α1 squeezes vessel walls.","a1.bp":"Tighter vessels push the pressure up.","a1.bladder":"α1 closes the bladder neck.","reflex.hr":"The pressure sensors notice the rise, and the vagus slows the heart.","reflexup.hr":"The pressure sensors notice the fall and speed the heart up.",
"xa1.ves":"Nothing is squeezing the vessels now, so they relax.","xa1.bp":"Relaxed vessels hold less pressure, most of all on standing.","xa1.bladder":"The bladder neck and prostate relax, so urine flows.",
"b1.hr":"β1 speeds the SA node.","b1.bp":"β1 makes each beat stronger, so the heart pumps out more.","b1.bpr":"β1 drives the heart and releases renin.","xb1.hr":"With β1 blocked, adrenaline cannot drive the SA node.","xb1.bp":"The heart pumps less and the kidney releases less renin.",
"b2.air":"β2 relaxes bronchial muscle.","b2.ves":"β2 opens vessels in skeletal muscle.","b2.muscle":"β2 on skeletal muscle causes a fine tremor.","b2.gut":"Rush signals tell the gut wall to rest.","b2.bp":"Open vessels let the lower pressure number fall.","b3.bladder":"β3 relaxes the bladder wall, so it can hold more.","xb2.air":"β2 was keeping the airways open. Risky in asthma.","xb2.muscle":"With β2 blocked, tremor settles.","xb.iop":"The ciliary body makes less fluid.",
"a2.brain":"α2 quiets the brain's alarm centre.","a2.bp":"The brain sends fewer rush signals to the vessels.","a2.hr":"Fewer rush signals reach the heart.","a2.saliva":"Less signal to the glands, so the mouth feels dry.",
"D1.ves":"At a low dose, D1 opens the kidney's vessels.","cns.brain":"It enters the brain and releases noradrenaline and dopamine.","FP.iop":"Fluid leaves through a second exit, the uveoscleral route.","glu.hr":"Glucagon raises cAMP in the heart without needing β receptors.","glu.bp":"A stronger beat lifts the pressure."
};
const NIL={
"Neostigmine.brain":"It carries a charge, so it cannot cross into the brain.","Pyridostigmine.brain":"It carries a charge, so it stays out of the brain.","Glycopyrrolate.brain":"It carries a charge, so it cannot enter the brain.","Ipratropium.brain":"It is inhaled, charged and barely absorbed, so the brain never meets it.","Tiotropium.pupil":"Inhaled properly, very little reaches the rest of the body.",
"Vecuronium.brain":"The patient is paralysed but fully awake. That is why an anaesthetic is always given too.","Succinylcholine.brain":"It paralyses but does not put anyone to sleep. Always give an anaesthetic too.","Atropine.muscle":"Atropine blocks muscarinic receptors only. Skeletal muscle uses Nm.",
"Tamsulosin.bp":"It prefers α1A in the prostate, so vessels are mostly spared.","Timolol.pupil":"It cuts fluid production and leaves the pupil alone. That is its advantage over pilocarpine.","Latanoprost.pupil":"It opens a drain. It does not touch the iris muscles.","Salbutamol.pupil":"The iris uses α1 and M3, not β2.","Esmolol.air":"It prefers β1, so the airways are mostly spared at usual doses.","Phenylephrine.air":"It works on α1. The airways need β2."
};
// name: [topic, action in the synapse, receptor label, how it works, effects "organ value:why", kind (for switches), use, watch]
const AG={
"Rest nerves on":[0,"nerve","M2 and M3","The parasympathetic nerves fire and release acetylcholine onto muscarinic receptors.","pupil-2:M3 saliva2:M3 hr-2:M2 air-1:M3 gut2:M3 bladder2:M3","Parasympathetic","Resting and digesting","Sleep, a good meal, a quiet evening"],
"Rush nerves on":[0,"nerve","α and β","The sympathetic nerves fire. Noradrenaline hits α and β receptors, helped by adrenaline from the adrenal gland.","pupil2:a1 hr2:b1 ves1:a1 bp1:b1 air2:b2 gut-2:b2 bladder-1:b3 sweat2:M3","Sympathetic","Fright, fight and flight","A dog, an exam, a cold shower"],
"Press α1":[0,"agonist","α1","α1 is a squeezer. It raises calcium inside smooth muscle.","ves2:a1 bp2:a1 pupil2:a1 bladder-2:a1 hr-1:reflex","Gq, calcium up","Vessels, iris, bladder neck","Phenylephrine presses this one"],
"Press α2":[0,"pre","α2","α2 sits on the nerve ending itself. It tells the nerve to stop releasing noradrenaline.","bp-2:a2 hr-1:a2 brain-1:a2","Gi, cAMP down","Brainstem, nerve endings","Clonidine presses this one"],
"Press β1":[0,"agonist","β1","β1 is mostly in the heart, and in the kidney where it releases renin.","hr2:b1 bp1:b1","Gs, cAMP up","Heart and kidney","Dobutamine presses this one"],
"Press β2":[0,"agonist","β2","β2 is a relaxer of smooth muscle.","air2:b2 ves-1:b2 muscle1:b2","Gs, cAMP up","Airways, muscle vessels, uterus","Salbutamol presses this one"],
"Press β3":[0,"agonist","β3","β3 relaxes the bladder wall and breaks down fat.","bladder-2:b3","Gs, cAMP up","Bladder, fat","Mirabegron presses this one"],
"Press M2":[1,"agonist","M2","Acetylcholine lands on M2 in the heart. Less cAMP, more potassium leaving, slower beat.","hr-2:M2","Gi, cAMP down","Heart","The vagus nerve uses this one"],
"Press M3":[1,"agonist","M3","Acetylcholine lands on M3 in glands and smooth muscle. Calcium rises: glands pour and muscle squeezes.","pupil-2:M3 saliva2:M3 air-2:M3 gut2:M3 bladder2:M3 sweat1:M3","Gq, calcium up","Glands, iris, airways, gut, bladder","Pilocarpine presses this one"],
"Press Nn":[1,"agonist","Nn","Nn is a fast channel in every ganglion, rest and rush alike. Both teams fire at once.","hr1:Nn.mix bp1:Nn.mix gut1:Nn.gut","Ion channel","All ganglia, adrenal medulla","Nicotine presses this one"],
"Press Nm":[1,"agonist","Nm","Nm is a fast channel on skeletal muscle.","muscle2:Nm","Ion channel","Nerve-muscle junction","The body's own movement switch"],
"Block choline uptake":[1,"uptake","choline pump","The nerve cannot bring choline in, so it slowly runs out of acetylcholine. Hemicholinium does this.","muscle-2:less saliva-1:less","Step 1: making","Lab tool only","This step sets the speed of the whole line"],
"Block vesicle loading":[1,"load","vesicle","Acetylcholine is made but cannot be packed into vesicles. Vesamicol does this.","muscle-2:less saliva-1:less","Step 2: packing","Lab tool only","Empty vesicles carry no message"],
"Botulinum toxin":[1,"norel","release gate","It cuts the proteins that let vesicles open, so nothing gets out.","muscle-2:less saliva-1:less sweat-1:less","Step 3: release","Eyelid spasm, squint, heavy sweating","Lasts about 3 months"],

"Bethanechol":[2,"agonist","M3","It copies acetylcholine and the enzyme cannot destroy it. It favours bladder and gut.","bladder2:M3 gut2:M3 saliva1:M3 air-1:M3 sweat1:M3"],
"Pilocarpine":[2,"agonist","M3","A plant alkaloid that presses muscarinic receptors. Used as eye drops, or tablets for dry mouth.","pupil-2:M3 iop-2:M3 saliva2:M3 sweat2:M3"],
"Cevimeline":[2,"agonist","M3","It prefers M3, so the glands get most of the message.","saliva2:M3 sweat1:M3 gut1:M3"],
"Neostigmine":[2,"ache","M and Nm","It blocks acetylcholinesterase, so acetylcholine piles up. It also presses Nm directly.","muscle2:Nm hr-1:M2 saliva2:M3 gut2:M3 bladder1:M3"],
"Pyridostigmine":[2,"ache","M and Nm","Same idea as neostigmine, but slower and longer, so it suits daily tablets.","muscle2:Nm gut1:M3 saliva1:M3 hr-1:M2"],
"Physostigmine":[2,"ache","M and N, brain too","It blocks the enzyme and has no charge, so it also gets into the brain.","pupil-2:M3 hr-1:M2 saliva2:M3 gut2:M3 brain1:ACh"],
"Edrophonium":[2,"ache","M and Nm","It holds the enzyme only by a weak bond, so it is gone in about 10 minutes.","muscle2:Nm hr-1:M2 saliva1:M3"],
"Donepezil":[2,"ache","brain","It blocks the enzyme mainly in the brain. One tablet a day.","brain1:ACh gut1:M3 hr-1:M2"],
"Rivastigmine":[2,"ache","brain","It blocks both cholinesterases in the brain. Also comes as a patch.","brain1:ACh gut1:M3"],
"Malathion":[2,"ache","M and N","An insecticide. It sticks to the enzyme so firmly that acetylcholine floods every synapse.","pupil-2:M3 saliva2:M3 hr-2:M2 air-2:M3 gut2:M3 bladder2:M3 sweat2:M3 muscle-2:dep"],
"Pralidoxime":[2,"free","the enzyme","It pulls the organophosphate off the enzyme, if given early. In a healthy body there is nothing for it to fix.",""],

"Atropine":[3,"block","M1, M2, M3","It sits in every muscarinic receptor and keeps acetylcholine out. It also enters the brain.","saliva-2:xM3 sweat-2:xM3 pupil2:xM3 hr2:xM2 air1:xM3 gut-2:xM3 bladder-2:xM3 heat1:xM brain1:xM"],
"Hyoscine":[3,"block","M, brain too","Same receptors as atropine, but it calms the brain and the balance centre.","brain-1:xMs saliva-2:xM3 pupil1:xM3 gut-1:xM3"],
"Glycopyrrolate":[3,"block","M, outside the brain","It blocks muscarinic receptors but its charge keeps it out of the brain.","saliva-2:xM3 hr1:xM2 gut-1:xM3 bladder-1:xM3"],
"Ipratropium":[3,"block","M in the airways","Breathed in, it blocks muscarinic receptors right in the bronchi. Lasts about 6 hours.","air2:xM3 saliva-1:xM3"],
"Tiotropium":[3,"block","M3 in the airways","Like ipratropium, but it leaves the receptor very slowly. One dose lasts a day.","air2:xM3 saliva-1:xM3"],
"Tropicamide":[3,"block","M3 in the eye","Eye drops that block the ring muscle and focusing for about 6 hours.","pupil2:xM3"],
"Darifenacin":[3,"block","M3","It prefers M3, so the bladder wall calms with less effect on the heart.","bladder-2:xM3 saliva-1:xM3 gut-1:xM3"],
"Trihexyphenidyl":[3,"block","M in the brain","It enters the brain and balances acetylcholine against dopamine.","muscle-1:GBx saliva-1:xM3 pupil1:xM3 bladder-1:xM3"],
"Pirenzepine":[3,"block","M1","It prefers M1 in the stomach, so acid falls with fewer other effects.","saliva-1:xM3"],

"Succinylcholine":[4,"stuck","Nm","It presses Nm like acetylcholine but will not let go. Twitching, then paralysis within a minute.","muscle-4:dep hr-1:M2"],
"Rocuronium":[4,"block","Nm","It blocks the Nm receptor and starts fast, in 60 to 90 seconds.","muscle-4:xNm"],
"Vecuronium":[4,"block","Nm","It blocks the Nm receptor and leaves heart and pressure alone.","muscle-4:xNm"],
"Cisatracurium":[4,"block","Nm","It blocks Nm, then falls apart by itself. No liver or kidney needed.","muscle-4:xNm"],
"Pancuronium":[4,"block","Nm, some M2","A long-acting Nm blocker that also takes the vagus brake off.","muscle-4:xNm hr1:xM2"],
"Sugammadex":[4,"wrap","rocuronium","It wraps around rocuronium or vecuronium like a cage. In a body without them, nothing happens.",""],
"Dantrolene":[4,"cell","RyR1, inside the muscle","It works inside the muscle and keeps calcium locked in its store.","muscle-2:RyR"],
"Baclofen":[4,"agonist","GABA-B, spinal cord","It presses GABA-B in the spinal cord, so fewer spasm orders are sent.","muscle-2:GB brain-1:GB"],

"Adrenaline":[5,"agonist","α1 α2 β1 β2 β3","It presses every adrenergic receptor.","air2:b2 bp2:a1 ves2:a1 hr2:b1 pupil1:a1 muscle1:b2"],
"Noradrenaline":[5,"agonist","α1 α2 β1","It squeezes vessels hard and has almost no β2 action.","ves2:a1 bp2:a1 hr-1:reflex"],
"Dopamine":[5,"agonist","D1, β1, α1","Dose decides: low opens kidney vessels, medium drives the heart, high squeezes vessels. This is a medium dose.","hr1:b1 bp1:b1 ves-1:D1"],
"Dobutamine":[5,"agonist","β1","It makes the heart squeeze harder with only a small rise in rate.","bp1:b1 hr1:b1 ves-1:b2"],
"Isoprenaline":[5,"agonist","β1 β2","It presses β1 and β2 and ignores α.","hr2:b1 air2:b2 ves-2:b2 bp-1:b2"],
"Salbutamol":[5,"agonist","β2","Breathed in, it goes for β2 in the bronchi and works within minutes.","air2:b2 muscle1:b2 hr1:reflexup"],
"Phenylephrine":[5,"agonist","α1","Pure α1: it squeezes vessels and opens the pupil, but leaves focusing alone.","ves2:a1 bp2:a1 pupil2:a1 hr-1:reflex bladder-1:a1"],
"Clonidine":[5,"pre","α2, brain","It presses α2 in the brainstem, so fewer rush signals leave the brain.","bp-2:a2 hr-1:a2 brain-1:a2 saliva-1:a2"],
"Mirabegron":[5,"agonist","β3","It presses β3, so the bladder wall relaxes. No dry mouth.","bladder-2:b3 bp0.6:b1"],
"Midodrine":[5,"agonist","α1","A tablet that turns into an α1 agonist. It holds pressure up on standing.","ves2:a1 bp2:a1 hr-1:reflex bladder-1:a1"],
"Dexmedetomidine":[5,"pre","α2, brain","It presses α2 in the brain. The patient is sleepy but wakes when called.","brain-2:a2 hr-1:a2 bp-1:a2"],
"Ephedrine":[5,"release","α and β","It pushes stored noradrenaline out, and presses α and β itself.","hr1:b1 bp2:a1 ves1:a1 air1:b2 brain1:cns bladder-1:a1"],
"Amphetamine":[5,"release","α and β, brain","It enters the brain and pushes noradrenaline and dopamine out of the nerve.","brain2:cns hr1:b1 bp1:a1 pupil1:a1"],

"Phenoxybenzamine":[6,"block","α1 α2, for good","It bonds to α receptors permanently, so even a surge of adrenaline cannot win.","ves-2:xa1 bp-2:xa1 hr1:reflexup"],
"Phentolamine":[6,"block","α1 α2","A fast α-blocker that lets go again. Good for sudden surges.","ves-2:xa1 bp-2:xa1 hr2:reflexup"],
"Prazosin":[6,"block","α1","It blocks α1 only, so the α2 brake still works and the heart speeds up less.","ves-2:xa1 bp-2:xa1 bladder1:xa1"],
"Tamsulosin":[6,"block","α1A, prostate","It prefers α1A in the prostate and bladder neck.","bladder2:xa1"],

"Propranolol":[7,"block","β1 β2","It blocks β1 and β2 alike, and it enters the brain.","hr-2:xb1 bp-1:xb1 air-2:xb2 muscle-1:xb2"],
"Esmolol":[7,"block","β1","A drip that blocks β1. Red cells break it down in minutes.","hr-2:xb1 bp-1:xb1"],
"Atenolol":[7,"block","β1","It prefers β1 and mostly stays out of the brain.","hr-2:xb1 bp-1:xb1"],
"Carvedilol":[7,"block","β1 β2 and α1","It blocks β and α1 together, so the heart rests and vessels open.","hr-1:xb1 bp-2:xb1 ves-1:xa1 air-1:xb2"],
"Labetalol":[7,"block","β1 β2 and α1","It blocks β and α1 together, so pressure falls without a racing heart.","bp-2:xa1 ves-2:xa1 hr-1:xb1 air-1:xb2"],
"Nebivolol":[7,"block","β1, plus nitric oxide","Very β1-selective, and it helps vessels release nitric oxide.","hr-2:xb1 bp-1:xb1 ves-1:NO"],
"Timolol":[7,"block","β1 β2 in the eye","Drops that make the eye produce less fluid. A little is absorbed into the body.","iop-2:xb air-1:xb2 hr-1:xb1"],
"Latanoprost":[7,"agonist","FP, in the eye","Not a β-blocker, but the other key glaucoma drop. It opens a second exit for fluid.","iop-2:FP"],
"Glucagon":[7,"agonist","glucagon receptor","The rescue for β-blocker overdose. It drives the heart by a separate door.","hr2:glu bp2:glu"]
};
WHY["GBx.muscle"]="With dopamine and acetylcholine back in balance, stiffness eases.";WHY["NO.ves"]="Nitric oxide relaxes the vessel wall.";WHY["b2.hr"]=WHY["b1.hr"];
Object.assign(DRUGS,{
Malathion:["Organophosphate, a poison","Head lice lotion, insecticide","Poisoning: treat with atropine and pralidoxime",1],
Isoprenaline:["β1 and β2 agonist","Heart block, until pacing","Fast heart, arrhythmia",4],
Ephedrine:["Mixed-acting agonist","Low pressure under spinal anaesthesia","Works less each time",4],
Amphetamine:["Indirect agonist, enters CNS","ADHD, narcolepsy","Dependence, high pressure",4],
Glucagon:["Hormone that raises cAMP","β-blocker overdose, low blood sugar","Vomiting",5]
});
// Rescue: t topic, p story, c condition, g organs to fix, o tray, a drug(s) needed, h hint, l lesson.
// keep: must not get worse. no: works on the signs but is still the wrong pick. sp: different effect in this patient. need: only safe after another drug. to: target instead of normal.
const CASES=[
{t:0,n:"Head rush",p:"The patient stood up too fast. The vessels are slack and the pressure has dropped.",c:"ves-2 bp-2 hr1",g:"ves bp",o:["Press α1","Press β2","Press β3","Press α2"],a:["Press α1"],h:"Which receptor squeezes vessel walls?",l:"α1 tightens vessels and lifts the pressure. β2 would have opened them further."},
{t:0,n:"Running for the bus",p:"The patient is sprinting but the airways are too narrow.",c:"air-2",g:"air",o:["Press β2","Press α1","Press β1","Press β3"],a:["Press β2"],h:"Two lungs, β2. One heart, β1.",l:"One heart: β1. Two lungs: β2. An easy way to keep them apart."},
{t:0,n:"Sleepy pacemaker",p:"The heart is crawling along.",c:"hr-2",g:"hr",o:["Press β1","Press α1","Press β3","Press α2"],a:["Press β1"],h:"Find the receptor that lives in the heart.",l:"β1 speeds the SA node. α1 made it worse, because higher pressure triggers the vagus."},
{t:1,n:"Too much light",p:"Bright sun, and the pupils are stuck wide open.",c:"pupil2",g:"pupil",o:["Press M3","Press M2","Press Nm","Press Nn"],a:["Press M3"],h:"The iris ring is smooth muscle.",l:"M3 is for glands and smooth muscle, and the iris ring is smooth muscle."},
{t:1,n:"Racing heart",p:"The heart will not slow down. Use the vagus.",c:"hr2",g:"hr",o:["Press M2","Press M3","Press Nn","Press Nm"],a:["Press M2"],h:"M2 has one main job.",l:"M2 is the heart's brake."},
{t:1,n:"Twitching eyelid",p:"The muscles keep squeezing by themselves. Stop the message at its source.",c:"muscle2",g:"muscle",o:["Botulinum toxin","Press Nm","Press M3","Press M2"],a:["Botulinum toxin"],h:"Keep acetylcholine from leaving the nerve.",l:"No release, no message. In real life it is injected into the exact muscle."},
{t:2,n:"Full but stuck",p:"The day after surgery. The bladder is full, nothing blocks it, and nothing comes out.",c:"bladder-2",g:"bladder",o:["Bethanechol","Atropine","Donepezil","Darifenacin"],a:["Bethanechol"],h:"Press M3 on the bladder wall.",l:"Bethanechol wakes the bladder. Never use it if something blocks the way out."},
{t:2,n:"Tired by evening",p:"Weak muscles and heavy eyelids, worse after effort: myasthenia gravis.",c:"muscle-2",g:"muscle",o:["Pyridostigmine","Bethanechol","Vecuronium","Atropine"],a:["Pyridostigmine"],h:"Few Nm receptors are left. Give them more acetylcholine.",l:"Saving acetylcholine lets the few working receptors do more."},
{t:2,n:"The datura dare",p:"Hot, dry, huge pupils and seeing things. The seeds block every muscarinic receptor.",c:"pupil2 saliva-2 hr2 heat1 brain2",g:"pupil hr brain",o:["Physostigmine","Neostigmine","Hyoscine","Pralidoxime"],a:["Physostigmine"],sp:{Physostigmine:["pupil-2:M3 saliva2:M3 hr-2:M2 heat-1:M3h brain-2:AChd","It reaches the brain as well as the body."],Neostigmine:["hr-2:M2 saliva2:M3 pupil-2:M3","The body settles but the brain is still confused, because neostigmine cannot get in."]},h:"The patient is confused. Which one gets into the brain?",l:"Physostigmine crosses into the brain. Neostigmine does not."},
{t:2,n:"Pesticide spill",p:"Pinpoint pupils, drooling, wet tight chest, slow heart, weak muscles. This one needs two drugs.",c:"pupil-2 saliva2 air-2 hr-2 sweat2 muscle-2",g:"saliva air hr muscle",o:["Atropine","Pralidoxime","Neostigmine","Bethanechol"],a:["Atropine","Pralidoxime"],sp:{Atropine:["air2:xM3 saliva-2:xM3 hr2:xM2 sweat-2:xM3 pupil2:xM3","Atropine dries the chest and frees the heart. It cannot touch Nm, so the muscles stay weak."],Pralidoxime:["muscle2:Nmf","The enzyme works again, so muscle strength returns."]},h:"One drug for the muscarinic signs, one to free the enzyme.",l:"Atropine first, because it is the wet, tight chest that kills. Then pralidoxime, before the bond ages."},
{t:3,n:"Pulse of 42",p:"Dizzy, with a very slow heart. The vagus is pulling too hard.",c:"hr-2",g:"hr",o:["Atropine","Neostigmine","Tropicamide","Darifenacin"],a:["Atropine"],h:"Take the M2 brake off.",l:"Atropine blocks M2, so the heart is free to speed up. The dry mouth is the price."},
{t:3,n:"Smoker's chest",p:"COPD with tight airways. The patient wants one puff a day.",c:"air-2",g:"air",o:["Tiotropium","Ipratropium","Pilocarpine","Bethanechol"],a:["Tiotropium"],no:{Ipratropium:"The airways open, but it wears off in about 6 hours. The patient wants one puff a day."},h:"Which inhaled blocker lets go very slowly?",l:"Tiotropium holds M3 for a day. Ipratropium does the same job for a shorter time."},
{t:3,n:"Too wet for theatre",p:"The patient is drooling before surgery. Dry the mouth and leave the brain alone.",c:"saliva2",g:"saliva",keep:"brain",o:["Glycopyrrolate","Atropine","Hyoscine","Neostigmine"],a:["Glycopyrrolate"],h:"Pick the one with a charge.",l:"All three blockers dry the mouth. Only glycopyrrolate stays out of the brain."},
{t:3,n:"Always running",p:"The bladder squeezes every half hour.",c:"bladder2",g:"bladder",o:["Darifenacin","Bethanechol","Pirenzepine","Tropicamide"],a:["Darifenacin"],h:"Block M3 on the bladder wall.",l:"Darifenacin favours M3, so the bladder calms down."},
{t:4,n:"Full stomach, tube now",p:"The patient needs a breathing tube within a minute and has just eaten. Relax the throat completely.",c:"hr1",g:"muscle",to:{muscle:-2},o:["Succinylcholine","Vecuronium","Baclofen","Neostigmine"],a:["Succinylcholine"],no:{Vecuronium:"It paralyses well, but takes about 3 minutes. Too slow with a full stomach.",Baclofen:"It eases spasm from the spinal cord. It cannot relax a throat for a tube."},h:"Fastest on, fastest off.",l:"Succinylcholine works in under a minute. The patient is asleep first, because relaxants do not cause sleep."},
{t:4,n:"Waking up weak",p:"Surgery is over but vecuronium is still blocking the muscles. Bring strength back without drooling or a slow heart. Two drugs.",c:"muscle-2",g:"muscle saliva hr",o:["Neostigmine","Glycopyrrolate","Succinylcholine","Baclofen"],a:["Neostigmine","Glycopyrrolate"],sp:{Glycopyrrolate:["saliva-2:xM3 hr1:xM2","It blocks muscarinic receptors, so it covers neostigmine's drooling and slow heart."]},h:"More acetylcholine for the muscle, and a shield for everything else.",l:"Neostigmine beats the blocker at Nm. Glycopyrrolate covers its muscarinic side effects."},
{t:4,n:"Burning up in theatre",p:"After halothane, the patient is rigid, boiling hot and racing.",c:"heat2 muscle2 hr2",g:"heat muscle hr",o:["Dantrolene","Baclofen","Neostigmine","Succinylcholine"],a:["Dantrolene"],sp:{Dantrolene:["muscle-2:RyR heat-2:RyR hr-2:RyR","Calcium is locked away again, so the muscle stops burning fuel."],Baclofen:["","The fault is inside the muscle. A spinal cord drug cannot reach it."],Succinylcholine:["","This drug triggers the reaction. More of it makes things worse."]},h:"The fault is a leaking calcium store inside the muscle.",l:"Malignant hyperthermia is a calcium leak through RyR1. Dantrolene closes it."},
{t:4,n:"Legs in spasm",p:"Months after a spinal injury the legs are stiff. Loosen them, do not paralyse them.",c:"muscle2",g:"muscle",o:["Baclofen","Vecuronium","Succinylcholine","Neostigmine"],a:["Baclofen"],h:"Quiet the order, not the junction.",l:"Baclofen calms the spinal cord. Junction blockers would have stopped breathing."},
{t:5,n:"Bee sting",p:"Swelling, wheeze and the pressure is crashing. One drug has to fix both.",c:"air-2 bp-2 ves-2 hr1",g:"air bp",o:["Adrenaline","Noradrenaline","Salbutamol","Clonidine"],a:["Adrenaline"],h:"You need α1 and β2 in one drug.",l:"Noradrenaline fixed only the pressure. Salbutamol fixed only the airways. Adrenaline does both."},
{t:5,n:"Asthma attack",p:"The airways have clamped down.",c:"air-2 hr1",g:"air",o:["Salbutamol","Phenylephrine","Noradrenaline","Propranolol"],a:["Salbutamol"],h:"Two lungs.",l:"β2 opens the bronchi. Propranolol blocks β2, which is why it is dangerous in asthma."},
{t:5,n:"Septic shock",p:"Fluids are in, but the vessels are wide open and pressure stays low.",c:"ves-2 bp-2 heat1 hr1",g:"ves bp",o:["Noradrenaline","Dobutamine","Salbutamol","Clonidine"],a:["Noradrenaline"],h:"The problem is the pipes, not the pump.",l:"Wide-open vessels need α1. Dobutamine helps the pump and leaves the pipes open."},
{t:5,n:"Tired pump",p:"The heart is failing. The beat is weak and the vessels are already squeezed tight.",c:"bp-1 ves1",g:"bp ves",o:["Dobutamine","Phenylephrine","Clonidine","Noradrenaline"],a:["Dobutamine"],h:"The problem is the pump, not the pipes.",l:"Dobutamine strengthens the beat. An α1 drug makes the weak heart push against tighter pipes."},
{t:6,n:"The slow stream",p:"An enlarged prostate is squeezing the way out. Blood pressure is normal, so keep it that way.",c:"bladder-2",g:"bladder",keep:"bp",o:["Tamsulosin","Phentolamine","Ephedrine","Phenylephrine"],a:["Tamsulosin"],h:"Pick the one that prefers the prostate.",l:"Tamsulosin relaxes α1A in the prostate. Phenylephrine-like cold remedies make the stream worse."},
{t:6,n:"The hidden tumour",p:"A phaeochromocytoma pours out adrenaline. Pressure and pulse are both sky high. Two drugs, and the order matters.",c:"bp2 ves2 hr2",g:"bp hr",o:["Phenoxybenzamine","Propranolol","Ephedrine","Salbutamol"],a:["Phenoxybenzamine","Propranolol"],need:{Propranolol:["Phenoxybenzamine","hr-1:xb1 ves1:unop","Stop! With β2 blocked and α1 still open for business, vessels clamp down and pressure can shoot up. Block α first."]},sp:{Propranolol:["hr-2:xb1","Safe now, because the α receptors are already covered."]},h:"α before β, like the alphabet.",l:"Block α first, then β. Alphabet order."},
{t:6,n:"The leaking drip",p:"A noradrenaline drip has leaked. The vessels in the arm are clamped and the skin is turning white.",c:"ves2",g:"ves",o:["Phentolamine","Phenylephrine","Propranolol","Ephedrine"],a:["Phentolamine"],sp:{Phentolamine:["ves-2:xa1","Injected into the skin, it opens the vessels right there."]},h:"Undo the α1 squeeze, quickly.",l:"Phentolamine blocks α1 where it was leaked and saves the skin."},
{t:7,n:"Thyroid storm",p:"Racing heart and shaking hands from too much thyroid hormone.",c:"hr2 muscle1 heat1",g:"hr muscle",o:["Propranolol","Salbutamol","Glucagon","Phentolamine"],a:["Propranolol"],h:"The tremor is β2. The racing is β1.",l:"Here you want both β1 and β2 blocked. Propranolol also slows T4 turning into T3."},
{t:7,n:"Ten quick minutes",p:"The heart races during surgery. Calm it with something that will be gone soon after.",c:"hr2",g:"hr",o:["Esmolol","Atenolol","Isoprenaline","Glucagon"],a:["Esmolol"],no:{Atenolol:"The heart slows, but the effect lasts all day. You wanted minutes."},h:"Red cells destroy this one.",l:"Esmolol has a half-life of about 9 minutes."},
{t:7,n:"Pressure in the eye, wheeze in the chest",p:"Open-angle glaucoma in someone with asthma. Lower the eye pressure and protect the lungs.",c:"iop2",g:"iop",keep:"air",o:["Latanoprost","Timolol","Atropine","Salbutamol"],a:["Latanoprost"],sp:{Atropine:["pupil2:xM3","It widens the pupil and does nothing to drain the fluid."]},h:"Even eye drops reach the lungs.",l:"Timolol drops lower eye pressure too, but enough is absorbed to tighten the airways."},
{t:7,n:"Too many tablets",p:"An overdose of β-blocker. The heart is slow and weak, and its β receptors are jammed.",c:"hr-2 bp-2",g:"hr bp",o:["Glucagon","Salbutamol","Esmolol","Timolol"],a:["Glucagon"],sp:{Salbutamol:["","The β receptors are jammed, so a β agonist has nowhere to land."]},h:"Find a door that is not β.",l:"Glucagon raises cAMP through its own receptor."}
];
WHY["M3h.heat"]="Sweating returns, so the body can cool.";WHY["AChd.brain"]="Acetylcholine is back in the brain, so confusion clears.";WHY["Nmf.muscle"]="The enzyme clears the flood, so Nm can work normally.";WHY["RyR.heat"]="Relaxed muscle stops making heat.";WHY["RyR.hr"]="With the crisis over, the heart settles.";WHY["unop.ves"]="Only α1 is left working, and α1 squeezes.";WHY["unop.bp"]="Pressure rises further.";
// signs used by the quiz and case studies
const SIGN={pin:"pupil-2",wide:"pupil2",slow:"hr-2",fast:"hr2",tight:"air-2",drool:"saliva2",sweat:"sweat2",pale:"bp-2",flush:"heat2",blue:"muscle-2",droop:"muscle-1",limp:"muscle-2",full:"bladder-2",eyered:"iop2"};
const parse=s=>(s||"").split(" ").filter(Boolean).map(x=>{const m=x.match(/^([a-z]+)(-?[\d.]+)(?::(.+))?$/);return{o:m[1],v:+m[2],w:m[3]}});
const vec=s=>{const o={};for(const e of parse(s))o[e.o]=e.v;return o};
const clamp=n=>Math.max(-2,Math.min(2,n));
const add=(st,list)=>{const o={...st};for(const e of list)o[e.o]=clamp((o[e.o]||0)+e.v);return o};
const whyOf=e=>WHY[e.w?.includes(".")?e.w:e.w+"."+e.o];
// what a drug does in a given case, after the drugs already given
const doseIn=(cs,name,given)=>{const n=cs?.need?.[name];if(n&&!given.includes(n[0]))return{fx:parse(n[1]),note:n[2]};const s=cs?.sp?.[name];return s?{fx:parse(s[0]),note:s[1]}:{fx:parse(AG[name][4]),note:""}};
const judge=(cs,st,given)=>{const c=vec(cs.c),left=cs.g.split(" ").filter(o=>Math.abs((st[o]||0)-(cs.to?.[o]||0))>.5),hurt=(cs.keep||"").split(" ").filter(o=>o&&Math.abs(st[o]||0)>Math.abs(c[o]||0)+.5),
 bad=given.find(d=>cs.no?.[d]),all=cs.a.every(d=>given.includes(d));return{left,hurt,bad,all,win:!left.length&&!hurt.length&&!bad&&all}};

// Each organ: which photo set shows it, and where to zoom on the full-body photo (x%, y%, zoom).
const SHOT={
pupil:["eye",50,30,3.4],iop:["eye",50,30,3.4],saliva:["mouth",50,36,2.6],hr:["heart",50,52,2.2],bp:["ves",50,52,2],ves:["ves",50,52,2],
air:["air",50,50,2.2],gut:["gut",50,62,2],bladder:["blad",50,68,2],sweat:["face",50,26,2.2],heat:["face",50,30,1.9],muscle:["hand",72,60,2.4],brain:["face",50,28,2]};
// frames per set, and whether the set loops (a beat, a wave) or is a still ladder from low to high
const SET={eye:{n:5,c:"Pupil"},mouth:{n:5,c:"Mouth"},heart:{n:10,loop:1,c:"Heart"},ves:{n:5,c:"Vessel"},air:{n:5,c:"Airway"},gut:{n:10,loop:1,c:"Gut"},blad:{n:5,c:"Bladder"},face:{n:5,c:"Face"},hand:{n:5,c:"Hand"},ov:{c:"Whole patient"}};
