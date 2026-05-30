console.log("Script running");

// Helper function - gets a random integer up to (but not including) the maximum
const getRandomInt = (max) => {
  return Math.floor(Math.random() * Math.floor(max));
};

// Capture the three major foci of user interaction in variables.
const submitButton = document.querySelector("#submit");
const queryField = document.querySelector("#search");
const imageHolderDiv = document.querySelector("#imageholder");

// Log the elements to confirm that the querySelectors worked.
console.log(submitButton);
console.log(queryField);
console.log(imageHolderDiv);

submitButton.addEventListener("click", async (e) => {
  let myKey = "puIQvCLRFem5twrAFHL4t5enMsUWpyaE";
  let topic = queryField.value;
  console.log(topic);
  
  let response = await fetch(`https://api.giphy.com/v1/gifs/search?api_key=${myKey}&q=${topic}`);
  let json = await response.json();
  console.log(json);
  let index = getRandomInt(json.data.length);
  console.log(index);
  console.log(json.data[index].images);

  let image = json.data[index].images.downsized.url;
  console.log(image);

  imageHolderDiv.innerHTML = `<img src="${image}"/>` + imageHolderDiv.innerHTML;
  queryField.value = "";
});
