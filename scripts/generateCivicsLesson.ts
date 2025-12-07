// Script to generate 7th Grade Civics Lesson: SS.7.CG.1.1
// Run with: npx tsx scripts/generateCivicsLesson.ts

import { generateStoryboard } from '../services/geminiService';

interface VideoConfig {
    title: string;
    topic: string;
    objective: string;
    context: string;
    durationMinutes: number;
    sceneDurationSeconds: number;
}

const VIDEOS: VideoConfig[] = [
    {
        title: "Video 1: Ancient Greece's Influence on American Government",
        topic: "Ancient Greece and American Democracy",
        objective: "Explain the influence of ancient Greece on America's constitutional republic",
        context: `Focus on:
        1. Athens and Direct Democracy - citizens voting directly on laws, the Agora as public forum
        2. Greek Philosophers - Plato's Republic, Aristotle's government classifications, Socrates questioning authority
        3. Connections to America - town halls, individual rights, civic duty
        Use engaging visuals showing ancient Athens transforming into modern Washington D.C.
        Make it relatable for 7th graders with clear examples.`,
        durationMinutes: 4,
        sceneDurationSeconds: 10
    },
    {
        title: "Video 2: Ancient Rome's Influence on American Government",
        topic: "Ancient Rome and the American Republic",
        objective: "Explain the influence of ancient Rome on America's constitutional republic",
        context: `Focus on:
        1. Roman Republic Structure - Senate, separation of powers, elected representatives
        2. Roman Legal Innovations - Twelve Tables, innocent until proven guilty, fair trials
        3. Direct Influences - U.S. Senate name, checks and balances, Latin mottos (E Pluribus Unum), Capitol architecture
        Show visual comparisons between Roman Forum and U.S. Capitol.
        Emphasize the word "Republic" and what it means.`,
        durationMinutes: 4,
        sceneDurationSeconds: 10
    },
    {
        title: "Video 3: Judeo-Christian Ethics & Comparing Ancient to Modern Democracy",
        topic: "Foundations of American Values and Government Comparison",
        objective: "Compare democratic principles of ancient Greece and Rome with the United States, and explain how Judeo-Christian ethical ideas influenced America's constitutional republic",
        context: `Focus on:
        1. Judeo-Christian Influences - natural law, equality before God → equality before law, Ten Commandments' influence, individual dignity
        2. Comparison - Greece (direct democracy) vs Rome (republic) vs USA (federal republic)
        3. Synthesis - Founders combined best ideas, created Constitutional Republic, ongoing evolution
        Use a visual comparison chart/Venn diagram style.
        End with "E Pluribus Unum - Out of Many, One" message.`,
        durationMinutes: 4,
        sceneDurationSeconds: 10
    }
];

const STYLE = "Educational Documentary";
const CHARACTER = "A friendly, animated history guide character - a young historian with a tablet showing historical images, wearing casual modern clothes but surrounded by floating historical artifacts";

async function generateVideoStoryboard(video: VideoConfig): Promise<void> {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Generating: ${video.title}`);
    console.log(`${'='.repeat(60)}\n`);

    const durationText = `${video.durationMinutes} minutes`;

    try {
        const scenes = await generateStoryboard(
            video.topic,
            video.context,
            [video.objective],
            durationText,
            CHARACTER,
            video.sceneDurationSeconds
        );

        console.log(`\n✅ Generated ${scenes.length} scenes for ${video.title}\n`);

        scenes.forEach((scene, index) => {
            console.log(`--- Scene ${index + 1} ---`);
            console.log(`Start: ${scene.start_description}`);
            console.log(`End: ${scene.end_description}`);
            console.log(`Script: ${scene.script}`);
            console.log(`Word count: ${scene.script.split(' ').length}`);
            console.log('');
        });

        return;
    } catch (error) {
        console.error(`❌ Error generating ${video.title}:`, error);
        throw error;
    }
}

async function main() {
    console.log('🎬 7th Grade Civics Lesson Generator');
    console.log('📚 Standard: SS.7.CG.1.1 - Ancient Influences on American Government');
    console.log(`📹 Generating ${VIDEOS.length} x 4-minute explainer videos\n`);

    for (const video of VIDEOS) {
        await generateVideoStoryboard(video);
        // Small delay between API calls
        await new Promise(resolve => setTimeout(resolve, 2000));
    }

    console.log('\n🎉 All storyboards generated successfully!');
    console.log('\nNext steps:');
    console.log('1. Open http://localhost:7338/');
    console.log('2. Use the storyboards above to create your videos');
    console.log('3. Or copy these into the app manually');
}

main().catch(console.error);
