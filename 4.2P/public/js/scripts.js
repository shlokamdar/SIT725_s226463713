const addCards = (items) => {
    items.forEach(item => {
        const ingredientItems = (item.ingredients || [])
            .map(ing => '<li>' + ing + '</li>')
            .join('');

        let itemToAppend = '<div class="col s12 m6 l3 center-align">' +
            '<div class="card medium"><div class="card-image waves-effect waves-block waves-light">' +
            '<img class="activator" src="' + item.image + '">' +
            '<span class="card-title activator grey-text text-darken-4">' + item.name +
            '<i class="material-icons right">more_vert</i></span>' +
            '</div><div class="card-content">' +
            '<p><span class="chip">' + item.cuisine + '</span>' +
            '<span class="chip">' + item.difficulty + '</span>' +
            '<span class="chip">' + item.prepTimeMinutes + ' min</span>' +
            '<span class="chip">Serves ' + item.servings + '</span></p>' +
            '</div>' +
            '<div class="card-reveal">' +
            '<span class="card-title grey-text text-darken-4">' + item.name + '<i class="material-icons right">close</i></span>' +
            '<p><strong>Ingredients:</strong></p><ul>' + ingredientItems + '</ul>' +
            '<p>' + item.chefNotes + '</p>' +
            '</div></div></div>';
        $("#card-section").append(itemToAppend);
    });
}

const loadRecipes = () => {
    fetch('/api/recipes')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok: ' + response.status);
            }
            return response.json();
        })
        .then(body => addCards(body.data))
        .catch(err => {
            console.error('Failed to load recipes from /api/recipes', err);
            $("#card-section").append('<div class="col s12 center-align"><p>Could not load recipes right now.</p></div>');
        });
}

// This now really persists the suggestion server-side instead of only
// logging it to the console — the "function moved to the server" change.
const submitSuggestion = () => {
    const formData = {
        first_name: $('#first_name').val(),
        recipe_name: $('#recipe_name').val(),
        email: $('#email').val()
    };

    fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
    })
        .then(response => response.json())
        .then(result => {
            if (result.statusCode === 201) {
                alert("Thanks " + (formData.first_name || "there") + "! Your recipe suggestion was saved.");
                $('#modal1').modal('close');
                $('#suggestForm')[0].reset();
            } else {
                alert("Sorry, something went wrong saving your suggestion.");
            }
        })
        .catch(err => {
            console.error('Failed to save suggestion', err);
            alert("Sorry, something went wrong saving your suggestion.");
        });
}

$(document).ready(function () {
    $('.materialboxed').materialbox();
    $('.modal').modal();
    $('#formSubmit').click(() => {
        submitSuggestion();
    });

    loadRecipes();
});
