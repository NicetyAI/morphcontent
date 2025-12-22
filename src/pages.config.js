import Home from './pages/Home';
import BlogGenerator from './pages/BlogGenerator';
import BlogEditor from './pages/BlogEditor';
import ContentLibrary from './pages/ContentLibrary';


export const PAGES = {
    "Home": Home,
    "BlogGenerator": BlogGenerator,
    "BlogEditor": BlogEditor,
    "ContentLibrary": ContentLibrary,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};