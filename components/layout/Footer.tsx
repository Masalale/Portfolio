export function Footer() {
  return (
    <footer className="bg-taupe text-black min-h-[20vh] flex items-center py-10 sm:py-8 px-8 sm:px-4">
      <div className="max-w-[1200px] w-full mx-auto px-8 sm:px-4">
        <div className="flex justify-between items-center w-full max-w-[1200px] mx-auto md:flex-col md:gap-4 md:text-center">
          <p className="opacity-70">&copy; {new Date().getFullYear()} Clarence Ngángá Chomba</p>
        </div>
      </div>
    </footer>
  );
}
