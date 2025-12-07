// Node.js Script to generate 9th Grade Math: Geometric Proofs in GHOSTBUSTERS STYLE
// Standard: MA.912.GR.1.1 (9_math_1.1.2)
// FULL INSTRUCTIONAL DESIGN with pedagogical phases
// Run with: npx tsx scripts/generateGeometryGhostbusters.ts

import OpenAI from 'openai';
import { GoogleGenAI, Type } from "@google/genai";
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const GOOGLE_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!GOOGLE_API_KEY || !OPENAI_API_KEY) {
    console.error('Missing API keys in .env.local');
    process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: GOOGLE_API_KEY });
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

interface Scene {
    visual_description: string;
    narration: string;
    transition_hint: string;
    scene_type: 'hook' | 'teach' | 'demonstrate' | 'practice' | 'review';
    videoUrl?: string;
}

interface VideoConfig {
    title: string;
    filename: string;
    topic: string;
    objectives: string[];
    prerequisiteKnowledge: string[];
    keyVocabulary: string[];
    instructionalPhases: {
        hook: string;
        teach: string;
        demonstrate: string;
        practice: string;
        review: string;
    };
    durationMinutes: number;
    sceneDurationSeconds: number;
}

// INSTRUCTIONAL DESIGN: Full Lesson Videos (8 minutes each = 40 scenes)
const VIDEOS: VideoConfig[] = [
    {
        title: "GEOMETRY BUSTERS: The Case of the Vertical Angles",
        filename: "geometry_ghostbusters_vertical_angles",
        topic: "Proving Vertical Angles are Congruent",
        objectives: [
            "Define vertical angles as non-adjacent angles formed by two intersecting lines",
            "Understand that adjacent angles on a line are supplementary (sum to 180°)",
            "Prove algebraically that vertical angles must be congruent",
            "Apply vertical angle congruence to solve for unknown angle measures"
        ],
        prerequisiteKnowledge: [
            "Supplementary angles sum to 180°",
            "Linear pairs are supplementary",
            "Basic algebraic equation solving"
        ],
        keyVocabulary: [
            "Vertical angles - non-adjacent angles formed by intersecting lines",
            "Supplementary angles - angles that sum to 180°",
            "Linear pair - adjacent angles on a straight line",
            "Congruent - having equal measure"
        ],
        instructionalPhases: {
            hook: `OPENING MYSTERY (scenes 1-5):
                - Geometry Busters HQ receives distress call about "impossible angles"
                - Building where opposite angles ALWAYS match, defying expectations
                - Team assembles with "Angle Detection Equipment"
                - Drive to location discussing what they know about angles
                - Arrival at haunted intersection - two glowing lines crossing`,

            teach: `CONCEPT INTRODUCTION (scenes 6-15):
                - SCENE 6-7: Define what vertical angles ARE - show two intersecting lines creating 4 angles
                - SCENE 8-9: Label and identify the two PAIRS of vertical angles visually
                - SCENE 10-11: Show what adjacent angles are (sharing a side) vs vertical (across)
                - SCENE 12-13: Demonstrate that ADJACENT angles form a LINEAR PAIR (180°)
                - SCENE 14-15: Key insight - if A+B=180° and B+C=180°, then A=C (show visually)`,

            demonstrate: `WORKED EXAMPLES (scenes 16-25):
                - EXAMPLE 1: Simple case - if one angle is 70°, find its vertical angle
                - EXAMPLE 2: Given one angle is 3x+10° and vertical is 5x-20°, solve for x
                - EXAMPLE 3: Find ALL FOUR angles when given just ONE angle measure
                - EXAMPLE 4: Real-world application - railroad crossing angles
                - Each example shown as "capturing" different angle ghosts`,

            practice: `GUIDED PRACTICE (scenes 26-35):
                - Problem 1: Visual puzzle - which pairs are vertical? (identify)
                - Problem 2: If angle A = 125°, what is its vertical angle?
                - Problem 3: Two vertical angles are (2x+15)° and (4x-35)°. Solve for x.
                - Problem 4: Challenge - given three of four angles, verify vertical angle theorem
                - Problems presented as "ghost trapping" challenges`,

            review: `SUMMARY & CLOSURE (scenes 36-40):
                - Recap: Vertical angles are ALWAYS congruent
                - WHY it works: supplementary angle chain logic
                - Memory device: "X marks the spot - opposite angles match"
                - Preview next lesson: What about PARALLEL lines?
                - Victory celebration - theorem contained!`
        },
        durationMinutes: 8,
        sceneDurationSeconds: 12
    },
    {
        title: "GEOMETRY BUSTERS: Parallel Lines & The Transversal Terror",
        filename: "geometry_ghostbusters_parallel_transversal",
        topic: "Parallel Lines Cut by a Transversal - All Angle Relationships",
        objectives: [
            "Identify corresponding, alternate interior, alternate exterior, and co-interior angles",
            "Prove that corresponding angles are congruent when lines are parallel",
            "Apply angle relationships to determine if lines are parallel",
            "Calculate unknown angles using transversal properties"
        ],
        prerequisiteKnowledge: [
            "Vertical angles are congruent",
            "Supplementary angles sum to 180°",
            "Definition of parallel lines"
        ],
        keyVocabulary: [
            "Transversal - a line crossing two or more lines",
            "Corresponding angles - same position at each intersection",
            "Alternate interior angles - inside, opposite sides",
            "Alternate exterior angles - outside, opposite sides",
            "Co-interior/Same-side interior - inside, same side (supplementary)"
        ],
        instructionalPhases: {
            hook: `OPENING CRISIS (scenes 1-5):
                - Emergency: A ghostly TRANSVERSAL is cutting through the city's parallel train tracks!
                - If not contained, it could throw off ALL the angle calculations
                - Team grabs special "8-angle scanners" (8 angles formed by transversal)
                - Rush to the scene - two parallel lines being crossed
                - First scan shows 8 glowing angles - the investigation begins`,

            teach: `ANGLE RELATIONSHIPS (scenes 6-18):
                - SCENE 6-8: Setup - identify the 8 angles created (4 at each intersection)
                - SCENE 9-10: CORRESPONDING ANGLES - same position, same color glow = CONGRUENT
                - SCENE 11-12: ALTERNATE INTERIOR - inside, opposite sides = CONGRUENT
                - SCENE 13-14: ALTERNATE EXTERIOR - outside, opposite sides = CONGRUENT
                - SCENE 15-16: CO-INTERIOR - inside, same side = SUPPLEMENTARY (add to 180°)
                - SCENE 17-18: Summary visualization - all relationships lighting up together`,

            demonstrate: `WORKED EXAMPLES (scenes 19-28):
                - EXAMPLE 1: If one angle is 65°, find ALL 8 angles using relationships
                - EXAMPLE 2: Given corresponding angles (3x+5)° and (5x-15)°, prove parallel
                - EXAMPLE 3: Using alternate interior angles to find missing measures
                - EXAMPLE 4: Co-interior angles problem - (2x)° + (3x+30)° = 180°
                - EXAMPLE 5: Real application - determining if streets are truly parallel`,

            practice: `PRACTICE PROBLEMS (scenes 29-36):
                - Problem 1: Name the relationship between given angle pairs
                - Problem 2: Given angle 1 = 110°, find angles 2, 3, 4, 5, 6, 7, 8
                - Problem 3: Angles are (7x-20)° and (5x+16)°. Are lines parallel?
                - Problem 4: Multi-step problem combining multiple relationships`,

            review: `SUMMARY (scenes 37-40):
                - Quick reference: C=C, AI=C, AE=C, CI=180°
                - Memory trick: "Corresponding = Congruent, Same-side = Supplementary"
                - When to use each relationship
                - Transversal ghost contained - city safe!`
        },
        durationMinutes: 8,
        sceneDurationSeconds: 12
    },
    {
        title: "GEOMETRY BUSTERS: The Perpendicular Bisector Phantom",
        filename: "geometry_ghostbusters_perpendicular_bisector",
        topic: "Perpendicular Bisector Theorem and Its Converse",
        objectives: [
            "Define perpendicular bisector as a line perpendicular to a segment at its midpoint",
            "Prove that any point on the perpendicular bisector is equidistant from endpoints",
            "Apply the converse: if equidistant from endpoints, the point lies on the bisector",
            "Use perpendicular bisector properties in geometric constructions and proofs"
        ],
        prerequisiteKnowledge: [
            "Definition of perpendicular lines (90° angle)",
            "Definition of midpoint (divides segment in half)",
            "Distance formula or segment measurement"
        ],
        keyVocabulary: [
            "Perpendicular bisector - line perpendicular to segment at its midpoint",
            "Equidistant - same distance from two points",
            "Theorem - proven mathematical statement",
            "Converse - reversing the if-then of a theorem"
        ],
        instructionalPhases: {
            hook: `THE MYSTERY (scenes 1-5):
                - Reports of a phantom appearing EXACTLY between two haunted locations
                - No matter where witnesses stand, they're always same distance from both sites
                - Team realizes: the phantom must be on the PERPENDICULAR BISECTOR
                - Equipment check: distance measurers, angle detectors
                - Arrival at scene - two glowing hotspots marking the endpoints`,

            teach: `THE THEOREM (scenes 6-16):
                - SCENE 6-7: What IS a perpendicular bisector? (perpendicular + passes through midpoint)
                - SCENE 8-9: Visualize: pick ANY point on the perpendicular bisector
                - SCENE 10-11: Measure distance to endpoint A, then distance to endpoint B
                - SCENE 12-13: THEY'RE EQUAL! Show this with multiple points on the bisector
                - SCENE 14-15: WHY? Use congruent triangles (SAS) to prove it
                - SCENE 16: THE CONVERSE - if a point is equidistant, it MUST be on the bisector`,

            demonstrate: `WORKED EXAMPLES (scenes 17-27):
                - EXAMPLE 1: Given segment AB, construct perpendicular bisector
                - EXAMPLE 2: Point P is on perpendicular bisector of AB. PA=15. Find PB.
                - EXAMPLE 3: Is point (3,4) on the perpendicular bisector of segment from (0,0) to (6,0)?
                - EXAMPLE 4: Find ALL points equidistant from A(-2,0) and B(4,0)
                - EXAMPLE 5: Application - finding the best location for a facility between two towns`,

            practice: `PRACTICE (scenes 28-35):
                - Problem 1: Identify whether given line is a perpendicular bisector
                - Problem 2: Given perpendicular bisector situation, find missing distances
                - Problem 3: Determine if a point lies on the perpendicular bisector
                - Problem 4: Construction challenge - locate point equidistant from two given points`,

            review: `CLOSING (scenes 36-40):
                - The theorem: On bisector → equidistant
                - The converse: Equidistant → on bisector
                - Memory device: "The bisector keeps things EQUAL"
                - Phantom captured using perpendicular bisector trap!
                - Preview: How does this help with triangle centers?`
        },
        durationMinutes: 8,
        sceneDurationSeconds: 12
    },
    {
        title: "GEOMETRY BUSTERS: Writing the Paranormal Report (Paragraph Proofs)",
        filename: "geometry_ghostbusters_paragraph_proofs",
        topic: "Writing Geometric Proofs in Paragraph Format",
        objectives: [
            "Identify the components of a paragraph proof: Given, reasoning, conclusion",
            "Use definitions, postulates, and theorems as justifications",
            "Connect logical steps with appropriate transition words",
            "Write complete paragraph proofs for basic geometric relationships"
        ],
        prerequisiteKnowledge: [
            "Basic geometric definitions (supplementary, vertical, etc.)",
            "Angle relationships from previous lessons",
            "Understanding of logical reasoning"
        ],
        keyVocabulary: [
            "Given - the initial information stated as true",
            "Prove - the statement we must show is true",
            "Justification - the reason a statement is true",
            "Logical sequence - steps that follow from each other"
        ],
        instructionalPhases: {
            hook: `THE PROBLEM (scenes 1-5):
                - Team returns to HQ with captured geometric entities
                - Boss demands OFFICIAL DOCUMENTATION (the proof!)
                - "We can't just SAY vertical angles are congruent - we have to PROVE it!"
                - Introduction to the "proof filing system"
                - Stakes: Without proper proof, entities could escape!`,

            teach: `PROOF STRUCTURE (scenes 6-16):
                - SCENE 6-7: What IS a paragraph proof? (sentences, not two-columns)
                - SCENE 8-9: START with GIVEN information - what do we know for certain?
                - SCENE 10-11: STATE what we need to PROVE - our goal
                - SCENE 12-13: BUILD logical chain - each step must follow from previous
                - SCENE 14-15: JUSTIFY each statement with definition, postulate, or theorem
                - SCENE 16: END with conclusion - restate what was proven`,

            demonstrate: `WRITING PROOFS (scenes 17-28):
                - EXAMPLE 1: Simple proof - "If angles are supplementary to the same angle, they are congruent"
                  * Given, logical steps, definitions used, conclusion
                - EXAMPLE 2: Prove vertical angles are congruent (full paragraph proof)
                  * Show building sentence by sentence
                - EXAMPLE 3: Prove alternate interior angles are congruent when lines are parallel
                - EXAMPLE 4: Prove a point on perpendicular bisector is equidistant
                - Each proof shown as "filing an official report"`,

            practice: `PROOF PRACTICE (scenes 29-36):
                - Problem 1: Identify the Given, Prove, and Reasoning in a completed proof
                - Problem 2: Fill in missing justifications in a proof
                - Problem 3: Arrange scrambled proof sentences in logical order
                - Problem 4: Write a complete paragraph proof from scratch`,

            review: `SUMMARY (scenes 37-40):
                - Proof formula: Given → Reasoning (with justifications) → Conclusion
                - Transition words: "Since... Therefore... Because... Thus..."
                - Common justifications: definitions, theorems, postulates
                - All reports filed - geometric entities properly documented!
                - Final celebration - team becomes "Certified Proof Writers"`
        },
        durationMinutes: 8,
        sceneDurationSeconds: 12
    }
];

const STYLE = "1980s Ghostbusters movie aesthetic with neon green/blue ghost effects, proton pack energy beams, PKE meters, jump suits, ghost traps, dark atmospheric lighting with dramatic glowing geometric shapes";

async function generateStoryboard(config: VideoConfig): Promise<Scene[]> {
    const numScenes = Math.ceil((config.durationMinutes * 60) / config.sceneDurationSeconds);
    const minWords = Math.floor(config.sceneDurationSeconds * 2);
    const maxWords = Math.ceil(config.sceneDurationSeconds * 2.5);

    const prompt = `You are creating a FULL LESSON PLAN video in GHOSTBUSTERS style for 9th grade geometry.

TOPIC: "${config.topic}"

LEARNING OBJECTIVES (students will be able to):
${config.objectives.map((o, i) => `${i + 1}. ${o}`).join('\n')}

PREREQUISITE KNOWLEDGE:
${config.prerequisiteKnowledge.map(p => `- ${p}`).join('\n')}

KEY VOCABULARY TO TEACH:
${config.keyVocabulary.map(v => `- ${v}`).join('\n')}

CRITICAL REQUIREMENTS:
1. Generate EXACTLY ${numScenes} scenes (8-minute video, 12 seconds each)
2. NO TEXT/WORDS visible in visuals - pure visual storytelling
3. Each narration must be ${minWords}-${maxWords} words
4. Follow the INSTRUCTIONAL PHASES below for proper learning progression

VISUAL STYLE: ${STYLE}

=== INSTRUCTIONAL PHASES ===

PHASE 1 - HOOK (Scenes 1-5): ${config.instructionalPhases.hook}

PHASE 2 - TEACH (Scenes 6-15/18): ${config.instructionalPhases.teach}

PHASE 3 - DEMONSTRATE (Scenes 16-25/28): ${config.instructionalPhases.demonstrate}

PHASE 4 - PRACTICE (Scenes 26-35/36): ${config.instructionalPhases.practice}

PHASE 5 - REVIEW (Scenes 36-40): ${config.instructionalPhases.review}

=== SCENE REQUIREMENTS ===

For each scene provide:

1. "scene_type": One of "hook", "teach", "demonstrate", "practice", "review"

2. "visual_description": Detailed GHOSTBUSTERS-style visual (NO TEXT):
   - Dark, atmospheric lighting with glowing geometry
   - Characters in jumpsuits using geometric equipment
   - Math concepts shown as glowing entities/effects
   - Clear visual demonstrations of geometric relationships
   - Dynamic camera movements

3. "narration": Educational voice-over that ACTUALLY TEACHES:
   - For "teach" scenes: Explain concepts clearly with definitions
   - For "demonstrate" scenes: Walk through examples step-by-step
   - For "practice" scenes: Guide thinking process, reveal answers
   - Engaging tone but EDUCATIONAL SUBSTANCE
   - ${minWords}-${maxWords} words

4. "transition_hint": How scene ends for smooth connection to next

REMEMBER: This is a REAL LESSON. Students should LEARN the material, not just be entertained.
The narration should teach concepts they can use on tests and homework.

Return as JSON array.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        visual_description: { type: Type.STRING },
                        narration: { type: Type.STRING },
                        transition_hint: { type: Type.STRING },
                        scene_type: { type: Type.STRING }
                    },
                    required: ['visual_description', 'narration', 'transition_hint', 'scene_type']
                }
            }
        }
    });

    return JSON.parse(response.text || '[]');
}

async function generateVideoWithSora(
    visualDescription: string,
    narration: string,
    transitionHint: string,
    sceneType: string,
    duration: number,
    sceneIndex: number,
    totalScenes: number
): Promise<string> {
    let transitionPrefix = '';
    let transitionSuffix = '';

    if (sceneIndex > 0) {
        transitionPrefix = 'Scene opens smoothly continuing from previous action. ';
    }
    if (sceneIndex < totalScenes - 1) {
        transitionSuffix = ` Scene ends with: ${transitionHint}`;
    }

    const prompt = `GHOSTBUSTERS-STYLE educational animation. ${STYLE}.

Scene type: ${sceneType.toUpperCase()} (${sceneType === 'teach' ? 'concept explanation' : sceneType === 'demonstrate' ? 'worked example' : sceneType === 'practice' ? 'problem solving' : sceneType})

${transitionPrefix}${visualDescription}${transitionSuffix}

The narrator teaches clearly: "${narration}"

Cinematic 1980s movie quality, atmospheric lighting, glowing neon geometry clearly showing mathematical relationships, smooth camera movements. NO text or words visible. Professional film quality with clear visual demonstrations of geometric concepts.`;

    console.log(`    Submitting to Sora API...`);

    let video = await openai.videos.create({
        model: 'sora-2',
        prompt: prompt,
        size: '1280x720',
        seconds: String(duration)
    });

    console.log(`    Video ID: ${video.id}`);

    let dots = 0;
    while (video.status === 'in_progress' || video.status === 'queued') {
        await sleep(3000);
        try {
            video = await openai.videos.retrieve(video.id);
            const progress = video.progress ?? 0;
            process.stdout.write(`\r    Progress: ${progress.toFixed(0)}% ${''.padEnd(dots % 4, '.')}`);
            dots++;
        } catch (error: any) {
            if (error.status === 503) {
                await sleep(5000);
                continue;
            }
            throw error;
        }
    }

    console.log('');

    if (video.status === 'failed') {
        throw new Error((video as any).error?.message || 'Video generation failed');
    }

    console.log(`    Downloading video...`);
    const content = await openai.videos.downloadContent(video.id);
    const arrayBuffer = await content.arrayBuffer();

    const outputDir = path.join(process.cwd(), 'output', 'geometry_ghostbusters');
    fs.mkdirSync(outputDir, { recursive: true });

    const filename = `scene_${String(sceneIndex + 1).padStart(2, '0')}_${sceneType}_${Date.now()}.mp4`;
    const filepath = path.join(outputDir, filename);
    fs.writeFileSync(filepath, Buffer.from(arrayBuffer));

    console.log(`    Saved: ${filepath}`);
    return filepath;
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function processVideo(config: VideoConfig): Promise<{ scenes: Scene[], outputPath: string }> {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`  👻 ${config.title}`);
    console.log(`${'='.repeat(80)}`);
    console.log(`\n  LEARNING OBJECTIVES:`);
    config.objectives.forEach((obj, i) => console.log(`    ${i + 1}. ${obj}`));
    console.log(`\n  DURATION: ${config.durationMinutes} minutes (${Math.ceil((config.durationMinutes * 60) / config.sceneDurationSeconds)} scenes)\n`);

    console.log('Step 1: Generating FULL LESSON storyboard...');
    const scenes = await generateStoryboard(config);

    // Count scene types
    const typeCounts = scenes.reduce((acc, s) => {
        acc[s.scene_type] = (acc[s.scene_type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    console.log(`  Generated ${scenes.length} educational scenes!`);
    console.log(`  Breakdown: Hook(${typeCounts.hook || 0}) | Teach(${typeCounts.teach || 0}) | Demonstrate(${typeCounts.demonstrate || 0}) | Practice(${typeCounts.practice || 0}) | Review(${typeCounts.review || 0})\n`);

    scenes.forEach((scene, idx) => {
        const wordCount = scene.narration.split(' ').length;
        const typeLabel = `[${scene.scene_type.toUpperCase()}]`.padEnd(13);
        console.log(`  Scene ${String(idx + 1).padStart(2, '0')} ${typeLabel}: ${scene.visual_description.substring(0, 45)}...`);
        console.log(`    Narration (${wordCount} words): "${scene.narration.substring(0, 50)}..."\n`);
    });

    console.log('\nStep 2: Generating videos with Sora...\n');

    for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i];
        console.log(`  Scene ${i + 1}/${scenes.length} [${scene.scene_type.toUpperCase()}]: WHO YA GONNA CALL?`);

        try {
            scene.videoUrl = await generateVideoWithSora(
                scene.visual_description,
                scene.narration,
                scene.transition_hint,
                scene.scene_type,
                config.sceneDurationSeconds,
                i,
                scenes.length
            );
            console.log(`    👻 BUSTED! Scene complete!\n`);

            if (i < scenes.length - 1) {
                console.log(`    Waiting 5s before next scene...\n`);
                await sleep(5000);
            }
        } catch (error: any) {
            console.error(`    ❌ FAILED: ${error.message}\n`);
        }
    }

    const outputDir = path.join(process.cwd(), 'output', 'geometry_ghostbusters');
    fs.mkdirSync(outputDir, { recursive: true });

    const outputPath = path.join(outputDir, `${config.filename}.json`);
    const output = {
        title: config.title,
        standard: 'MA.912.GR.1.1',
        code: '9_math_1.1.2',
        objectives: config.objectives,
        prerequisiteKnowledge: config.prerequisiteKnowledge,
        keyVocabulary: config.keyVocabulary,
        style: 'Ghostbusters',
        duration: `${config.durationMinutes} minutes`,
        provider: 'OpenAI Sora 2',
        hasAudio: true,
        instructionalDesign: true,
        generatedAt: new Date().toISOString(),
        sceneBreakdown: typeCounts,
        scenes: scenes.map((s, idx) => ({
            sceneNumber: idx + 1,
            sceneType: s.scene_type,
            visualDescription: s.visual_description,
            narration: s.narration,
            transitionHint: s.transition_hint,
            wordCount: s.narration.split(' ').length,
            videoPath: s.videoUrl
        })),
        stitchCommand: `ffmpeg -f concat -safe 0 -i scenes.txt -c copy ${config.filename}_final.mp4`
    };

    fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
    console.log(`\nSaved manifest: ${outputPath}`);

    // Generate FFmpeg concat file
    const scenesWithVideos = scenes.filter(s => s.videoUrl);
    if (scenesWithVideos.length > 0) {
        const concatFile = scenesWithVideos
            .map(s => `file '${path.basename(s.videoUrl!)}'`)
            .join('\n');
        fs.writeFileSync(path.join(outputDir, `${config.filename}_scenes.txt`), concatFile);
        console.log(`Generated ${config.filename}_scenes.txt for FFmpeg concatenation`);
    }

    return { scenes, outputPath };
}

async function main() {
    console.log('\n' + '='.repeat(80));
    console.log('  👻 GEOMETRY BUSTERS - 9TH GRADE MATH - FULL LESSON VIDEOS 👻');
    console.log('  Standard: MA.912.GR.1.1 - Geometric Proofs');
    console.log('  Style: GHOSTBUSTERS with INSTRUCTIONAL DESIGN');
    console.log('  Structure: Hook → Teach → Demonstrate → Practice → Review');
    console.log('  Duration: 8 minutes per video (40 scenes each)');
    console.log('  Provider: OpenAI Sora 2 (with audio)');
    console.log('='.repeat(80) + '\n');

    console.log('  "I ain\'t afraid of no PROOF!"');
    console.log('  "Real learning happens when you BUST those concepts!"');
    console.log('                    - Geometry Busters\n');

    for (const video of VIDEOS) {
        try {
            await processVideo(video);
        } catch (error: any) {
            console.error(`Failed: ${error.message}`);
        }
    }

    console.log('\n' + '='.repeat(80));
    console.log('  👻 BUSTIN\' MAKES ME FEEL GOOD! 👻');
    console.log('  Full lesson videos saved to: output/geometry_ghostbusters/');
    console.log('  Each video includes: Hook, Teaching, Examples, Practice, Review');
    console.log('='.repeat(80) + '\n');
}

main().catch(console.error);
