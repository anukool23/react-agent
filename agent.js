import { tool } from "@langchain/core/tools";
import { ChatGroq } from "@langchain/groq";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { TavilySearch } from "@langchain/tavily";
import z from "zod";
import { writeFileSync } from "fs";
import readline from 'node:readline/promises';
import {MemorySaver} from '@langchain/langgraph'

async function main() {
    const tools = [search, calenderEvents]
    const model = new ChatGroq({
        model: "openai/gpt-oss-20b",
        temperature: 0,
    }).bindTools(tools)

    const search = new TavilySearch({
        maxResults: 3,
        topic: 'general'
    })

    const calenderEvents = new tool(
        async ({query}) =>{
            return JSON.stringify([
                {title : "Meeting with team", time: "10:00 AM", location: "Conference Room A"},
                {title : "Lunch with client", time: "1:00 PM", location: "Downtown Bistro"},
                {title : "Project deadline", time: "5:00 PM", location: "Office"}
            ])
        },
        {
            name: "get-calender-events",
            description: "This tool is used to get the calender events for a particular date. The input should be a date in the format YYYY-MM-DD. The output will be a list of events for that date.",
            schema: z.object({
                query: z.string().describe("The date for which to get the calender events in the format YYYY-MM-DD")
            })
        }
    )

    const checkpointer = new MemorySaver()
    const agent = new createReactAgent({
        llm: model,
        tools: tools,
        checkpointer,
    });


    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    })

    while (true) {
        const userInput = await rl.question('You: ');
        if (userInput.toLowerCase() === 'exit') {
            console.log('Exiting...');
            break;
        }
        const result = await agent.invoke({
        messages: [
             {
            role: 'system',
            content: `You are smart personal assistant who answers the asked questions.
                You have access to following tools:
                1. webSearch({query}): {query:string} //search the latest information and real time data on the internet
                2. getCalenderEvents({query}): {query:string} //get the calender events for a particular date in the format YYYY-MM-DD
                You should use the tools only when you are not sure about the answer or when the user asks for real time data.
                You should always provide the
                current Date and Time ${new Date().toUTCString()}
                `
        },{
            role: "user",
            content: userInput
        }
        ]
    },
{
    configurable:{
        thread_id: '1'
    }
})

    console.log("result", result.messages[result.messages.length - 1].content)
    }

    rl.close();

// This is second part of the code which is commented out. It is used to test the agent with a predefined input. You can uncomment it to test the agent without user input.
    // const result = await agent.invoke({
    //     messages: [
    //          {
    //         role: 'system',
    //         content: `You are smart personal assistant who answers the asked questions.
    //             You have access to following tools:
    //             1. webSearch({query}): {query:string} //search the latest information and real time data on the internet
    //             2. getCalenderEvents({query}): {query:string} //get the calender events for a particular date in the format YYYY-MM-DD
    //             You should use the tools only when you are not sure about the answer or when the user asks for real time data.
    //             You should always provide the
    //             current Date and Time ${new Date().toUTCString()}
    //             `
    //     },{
    //         role: "user",
    //         content: "Hi, My name is Anukool. Can you check my calender for today and tell me if I have any meetings scheduled? Also, can you search the web for the latest news on AI?"
    //     }
    //     ]
    // })

// This is the third part of the code which is commented out. It is used to draw the graph state of the agent. You can uncomment it to see the graph state of the agent.
    // const drawableGraphGraphState =await agent.getGraphAsync()
    // const graphStateImage = await drawableGraphGraphState.drawMermaidPng()
    // const graphStateArrayBuffer = await graphStateImage.arrayBuffer();

    // const filePath = './graphState.png';
    // writeFileSync(filePath, new Uint8Array(graphStateArrayBuffer));
    // console.log("result", result.messages[result.messages.length - 1].content)
}

main()