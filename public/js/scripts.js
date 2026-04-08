//event listeners
let authorLinks = document.querySelectorAll("a");
for (authorLink of authorLinks) {
  authorLink.addEventListener("click", getAuthorInfo);
}

let likeForm = document.querySelector(
  'form[action="/validateThenSearchByLikes"]',
);
if(likeForm){
likeForm.addEventListener("submit", validateLikes);

}

async function getAuthorInfo() {
  var myModal = new bootstrap.Modal(document.getElementById("authorModal"));
  myModal.show();

  let url = `/api/author/${this.id}`;
  let response = await fetch(url);
  let data = await response.json();
  console.log(data);

  let authorInfo = document.querySelector("#authorInfo");
  authorInfo.innerHTML = `<h1>${data[0].firstName}
                          ${data[0].lastName}</h1>`;
  authorInfo.innerHTML += `<img src="${data[0].portrait}" width="200"><br>`;
  authorInfo.innerHTML += `<p><strong>Country of Origin: </strong>${data[0].country}</p>`;
  authorInfo.innerHTML += `<p><strong>Date of Birth: </strong>${data[0].dob.slice(0, 10)}</p>`;
  authorInfo.innerHTML += `<p><strong>Date of Death: </strong>${data[0].dod.slice(0, 10)}</p>`;
  authorInfo.innerHTML += `<p><strong>Profession: </strong>${data[0].profession}</p>`;
  authorInfo.innerHTML += `<p><strong>Gender: </strong>${data[0].sex}</p>`;
}

async function validateLikes(event) {
  event.preventDefault();

  let lower = Number(document.querySelector("#lowerBound").value);
  let upper = Number(document.querySelector("#upperBound").value);

  if (!Number.isInteger(lower) || !Number.isInteger(upper)) {
    alert("Please enter a valid number!");
    return;
  }

  if (lower > upper) {
    alert("Lower bounds must be less than or equal to upper bounds!");
    return;
  }

  event.target.submit();
}
