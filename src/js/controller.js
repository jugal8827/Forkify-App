import 'core-js/stable';
import 'regenerator-runtime/runtime';
import * as model from './model.js';
import { MODAL_CLOSE_SEC } from './config.js';
import RecipeView from './views/recipeView.js';
import SearchView from './views/searchView.js';
import ResultView from './views/resultView.js';
import PaginationView from './views/paginationView.js';
import BookmarkView from './views/bookmarkView.js';
import AddRecipeView from './views/addRecipeView.js';
import addRecipeView from './views/addRecipeView.js';
import bookmarkView from './views/bookmarkView.js';

const recipeContainer = document.querySelector('.recipe');

// https://forkify-api.herokuapp.com/v2

///////////////////////////////////////
if (module.hot) {
  module.hot.accept();
}

const controlRecipe = async function () {
  try {
    const id = window.location.hash.slice(1);

    if (!id) return;
    RecipeView.renderSpinner();

    // View selected results
    ResultView.update(model.getSearchResultPage());

    // Load Recipe
    await model.loadRecipe(id);

    // Render recipe
    RecipeView.render(model.state.recipe);

    BookmarkView.update(model.state.bookmarks);

    // console.log(recipe);
  } catch (err) {
    RecipeView.renderError();
  }
};

const controlSearchResult = async function () {
  try {
    ResultView.renderSpinner();
    const query = SearchView.getQuery();

    if (!query) return;
    await model.searchRecipe(query);
    // console.log(model.state.search.results);
    // ResultView.render(model.state.search.results);
    ResultView.render(model.getSearchResultPage());

    PaginationView.render(model.state.search);
  } catch (err) {
    console.error(`${err}`);
  }
};

const controlPagination = function (goToPage) {
  ResultView.render(model.getSearchResultPage(goToPage));

  PaginationView.render(model.state.search);
};

const controlServings = function (newServings) {
  model.updateServings(newServings);

  RecipeView.update(model.state.recipe);
};

const controlAddBookmarks = function () {
  if (!model.state.recipe.bookmarked) model.addBookmark(model.state.recipe);
  else model.deleteBookmark(model.state.recipe.id);

  RecipeView.update(model.state.recipe);

  BookmarkView.render(model.state.bookmarks);
};

const controlBookmark = function () {
  BookmarkView.render(model.state.bookmarks);
};

const clearBookmark = function () {
  localStorage.clear('bookmarks');
};
// clearBookmark();

const controlAddRecipe = async function (newRecipe) {
  try {
    AddRecipeView.renderSpinner();

    await model.uploadRecipe(newRecipe);

    RecipeView.render(model.state.recipe);

    BookmarkView.render(model.state.bookmarks);

    window.history.pushState(null, '', `#${model.state.recipe.id}`);

    setTimeout(() => {
      AddRecipeView.toggleWindow();
    }, MODAL_CLOSE_SEC * 1000);
  } catch (err) {
    console.error(err);
    addRecipeView.renderError(err);
  }
};

const init = function () {
  BookmarkView.addHandlerRender(controlBookmark);
  RecipeView.addHandlerRender(controlRecipe);
  RecipeView.addHandlerUpdateServings(controlServings);
  RecipeView.addHandlerBookmarks(controlAddBookmarks);
  SearchView.addHandlerSearch(controlSearchResult);
  PaginationView.addHandlerClick(controlPagination);
  AddRecipeView.addHandlerUpload(controlAddRecipe);
};
init();
// controlRecipe();
