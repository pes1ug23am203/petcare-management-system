
import React from 'react';
import ContactModal from './ContactModal';

const Footer: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  return (
    <>
      <footer className="bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-gray-700">
        <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="md:flex md:justify-between">
            <div className="mb-6 md:mb-0">
              <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">PetCare 🐾</span>
              <p className="mt-2 text-gray-500 dark:text-gray-400">Smart Care for Happy Pets.</p>
            </div>
            <div className="grid grid-cols-2 gap-8 sm:gap-6 sm:grid-cols-3">
              <div>
                <h2 className="mb-6 text-sm font-semibold text-gray-900 uppercase dark:text-white">Resources</h2>
                <ul className="text-gray-500 dark:text-gray-400 font-medium">
                  <li className="mb-4"><a href="#" className="hover:underline">FAQs</a></li>
                  <li><a href="#" className="hover:underline">Blog</a></li>
                </ul>
              </div>
              <div>
                <h2 className="mb-6 text-sm font-semibold text-gray-900 uppercase dark:text-white">Follow us</h2>
                <ul className="text-gray-500 dark:text-gray-400 font-medium">
                  <li className="mb-4"><a href="#" className="hover:underline ">Github</a></li>
                  <li><a href="#" className="hover:underline">Discord</a></li>
                </ul>
              </div>
              <div>
                <h2 className="mb-6 text-sm font-semibold text-gray-900 uppercase dark:text-white">Legal</h2>
                <ul className="text-gray-500 dark:text-gray-400 font-medium">
                  <li className="mb-4"><a href="#" className="hover:underline">Privacy Policy</a></li>
                  <li><a href="#" className="hover:underline" onClick={() => setIsModalOpen(true)}>Contact Us</a></li>
                </ul>
              </div>
            </div>
          </div>
          <hr className="my-6 border-gray-200 sm:mx-auto dark:border-gray-700 lg:my-8" />
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} PetCare™. All Rights Reserved.
          </div>
        </div>
      </footer>
      <ContactModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

export default Footer;
