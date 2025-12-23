import BlogEditor from './pages/BlogEditor';
import BlogGenerator from './pages/BlogGenerator';
import ContentLibrary from './pages/ContentLibrary';
import Home from './pages/Home';
import __Layout from './Layout.jsx';


export const PAGES = {
    "BlogEditor": BlogEditor,
    "BlogGenerator": BlogGenerator,
    "ContentLibrary": ContentLibrary,
    "Home": Home,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};