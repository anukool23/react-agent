import { writeFileSync } from "node:fs";

export async function printGraph(agent, graphPath){
     const drawableGraphGraphState =await agent.getGraphAsync()
        const graphStateImage = await drawableGraphGraphState.drawMermaidPng()
        const graphStateArrayBuffer = await graphStateImage.arrayBuffer();
        const filePath = graphPath || './graphState1.png';
        writeFileSync(filePath, new Uint8Array(graphStateArrayBuffer));
}