/**
 * Bring in LLM
 * Build the graph
 * Invoke the agent
 * Add the Memory
 */


import { tool } from "@langchain/core/tools";
import { ChatGroq } from "@langchain/groq";
import { END, MemorySaver, MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { TavilySearch } from "@langchain/tavily";
import z from "zod";
import { printGraph } from "./utils.js";
import readline from 'node:readline/promises';



/**
 * Memory
 */

const checkpointer = new MemorySaver()


/**
 * Tools
 */

const search = new TavilySearch({
    maxResults: 3,
    topic: 'general'
})

const calenderEvents = new tool(
    async ({ query }) => {
        return JSON.stringify([
            { title: "Meeting with team", time: "10:00 AM", location: "Conference Room A" },
            { title: "Lunch with client", time: "1:00 PM", location: "Downtown Bistro" },
            { title: "Project deadline", time: "5:00 PM", location: "Office" }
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

const tools = [search, calenderEvents]

const toolNode = new ToolNode(tools)


/**
 * Bring LLM
 */
const llm = new ChatGroq({
    model: "openai/gpt-oss-20b",
    temperature: 0,
}).bindTools(tools);

/**
 * Call the model
 */

async function callModel(state) {
    console.log("Calling the model...");
    const response = await llm.invoke(state.messages)
    // console.log("Model response:", response);
    return { messages: [response] };
}

function shouldContinue(state) {
    // console.log("messages",state.messages)
    const lastMessage = state.messages[state.messages.length - 1];
    if (lastMessage.tool_calls?.length) {
        return 'toolNode';
    }
    return '__end__'
}

const graph = new StateGraph(MessagesAnnotation)
    .addNode("llm", callModel)
    .addNode("toolNode", toolNode)
    .addEdge("__start__", "llm")
    .addEdge("toolNode", "llm")
    .addConditionalEdges("llm", shouldContinue,{
        __end__:END, 
        toolNode: 'toolNode'
    })

const app = graph.compile({ checkpointer });

async function main() {
    // await printGraph(app, './graphState2.png')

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
        const result = await app.invoke({
            messages: [{
                role: 'user',
                content: userInput
            }]
        }, { configurable: { thread_id: '1' } })
        const messages = result.messages
        const finalMessage = messages[messages.length - 1]
        console.log("Final message:", finalMessage.content);
    }
    rl.close()
}
main()