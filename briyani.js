/**
 * Cut the vegetable
 */

import { END, MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { writeFileSync } from "fs";

function cutTheVegetable(state) {
    console.log("Cutting the vegetable...");
    return state;
}

/**
 * Boil the rice
 */

function boilTheRice(state) {
    console.log("Boiling the rice...");
    return state;
}

/**
 * Add the salt
 */
function addTheSalt(state){
    console.log("Adding the salt...");
    return state;
}

/**
 * Taste the Briyani
 */
function tasteTheBriyani(state){
    console.log("Tasting the Briyani...");
    return state;
}

/**
 * Where to go
 */

function whereToGo() {
    if (true){
        return '__end__';
    }
    else{
        return 'addTheSalt';
    }
}

const graph =new StateGraph(MessagesAnnotation)
    .addNode('cutTheVegetable', cutTheVegetable)
    .addNode('boilTheRice', boilTheRice)
    .addNode('addTheSalt', addTheSalt)
    .addNode('tasteTheBriyani', tasteTheBriyani)
    .addEdge("__start__", "cutTheVegetable")
    .addEdge("cutTheVegetable", "boilTheRice")
    .addEdge("boilTheRice", "addTheSalt")
    .addEdge("addTheSalt", "tasteTheBriyani")
    .addConditionalEdges("tasteTheBriyani", whereToGo, {
        __end__:END,
        addTheSalt: 'addTheSalt'
    });

const briyaniProcess = graph.compile();

async function main(){
const finalState = await briyaniProcess.invoke({
    messages:[],
})
    const drawableGraphGraphState =await briyaniProcess.getGraphAsync()
    const graphStateImage = await drawableGraphGraphState.drawMermaidPng()
    const graphStateArrayBuffer = await graphStateImage.arrayBuffer();
    const filePath = './graphState1.png';
    writeFileSync(filePath, new Uint8Array(graphStateArrayBuffer));

console.log("Final State:", finalState);
}

main()