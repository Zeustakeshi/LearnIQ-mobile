import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { sampleData } from '../../utils/seedData';

export async function POST(req: Request) {
    try {
        const { availableTime, startDate } = await req.json();

        console.log('📅 Generating study plan...');
        console.log('⏰ Available Time:', availableTime);

        // Prepare context from sampleData
        const coursesContext = sampleData.courses.map(c => ({
            id: c.id,
            name: c.name,
            lessons: sampleData.lessons
                .filter(l => l.course_id === c.id)
                .map(l => ({
                    id: l.id,
                    name: l.name,
                    duration: l.duration, // seconds
                    index: l.lesson_index
                }))
        }));

        const schema = z.object({
            plan: z.array(z.object({
                date: z.string().describe('ISO date string (YYYY-MM-DD)'),
                startTime: z.string().describe('HH:mm format'),
                endTime: z.string().describe('HH:mm format'),
                lessonId: z.string(),
                courseName: z.string(),
                lessonName: z.string(),
                description: z.string().describe('Brief description of what to study')
            }))
        });

        const result = await generateObject({
            model: google('gemini-2.0-flash'),
            schema,
            prompt: `
                You are an expert study planner.
                Create a study schedule for the student based on their available time and the course content.
                
                Input:
                - Start Date: ${startDate || new Date().toISOString().split('T')[0]}
                - Available Time: ${JSON.stringify(availableTime)}
                - Courses: ${JSON.stringify(coursesContext)}

                Rules:
                1. Allocate lessons to the available time slots.
                2. Respect the lesson duration.
                3. Ensure lessons are ordered by their index.
                4. Do not schedule more than the available time per day.
                5. If a lesson is long, you can split it or schedule it when there is enough time.
                6. Output a list of study sessions.
            `,
        });

        console.log('✅ Plan generated:', result.object.plan.length, 'sessions');

        return new Response(JSON.stringify(result.object), {
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('❌ Error generating plan:', error);
        return new Response(JSON.stringify({ error: 'Failed to generate plan' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
