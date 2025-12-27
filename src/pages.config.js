import BlogEditor from './pages/BlogEditor';
import BlogGenerator from './pages/BlogGenerator';
import ContentCalendar from './pages/ContentCalendar';
import ContentLibrary from './pages/ContentLibrary';
import Home from './pages/Home';
import ImageGenerator from './pages/ImageGenerator';
import MediaLibrary from './pages/MediaLibrary';
import SavedSocialPosts from './pages/SavedSocialPosts';
import SharedBlogPreview from './pages/SharedBlogPreview';
import SocialMediaManager from './pages/SocialMediaManager';
import VideoGenerationManager from './pages/VideoGenerationManager';
import VideoGenerator from './pages/VideoGenerator';
import VideoEditor from './pages/VideoEditor';
import __Layout from './Layout.jsx';


export const PAGES = {
    "BlogEditor": BlogEditor,
    "BlogGenerator": BlogGenerator,
    "ContentCalendar": ContentCalendar,
    "ContentLibrary": ContentLibrary,
    "Home": Home,
    "ImageGenerator": ImageGenerator,
    "MediaLibrary": MediaLibrary,
    "SavedSocialPosts": SavedSocialPosts,
    "SharedBlogPreview": SharedBlogPreview,
    "SocialMediaManager": SocialMediaManager,
    "VideoGenerationManager": VideoGenerationManager,
    "VideoGenerator": VideoGenerator,
    "VideoEditor": VideoEditor,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};