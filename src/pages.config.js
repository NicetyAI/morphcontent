import BlogEditor from './pages/BlogEditor';
import BlogGenerator from './pages/BlogGenerator';
import ContentLibrary from './pages/ContentLibrary';
import Home from './pages/Home';
import MediaLibrary from './pages/MediaLibrary';
import SharedBlogPreview from './pages/SharedBlogPreview';
import SocialMediaManager from './pages/SocialMediaManager';
import SavedSocialPosts from './pages/SavedSocialPosts';
import ContentCalendar from './pages/ContentCalendar';
import __Layout from './Layout.jsx';


export const PAGES = {
    "BlogEditor": BlogEditor,
    "BlogGenerator": BlogGenerator,
    "ContentLibrary": ContentLibrary,
    "Home": Home,
    "MediaLibrary": MediaLibrary,
    "SharedBlogPreview": SharedBlogPreview,
    "SocialMediaManager": SocialMediaManager,
    "SavedSocialPosts": SavedSocialPosts,
    "ContentCalendar": ContentCalendar,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};