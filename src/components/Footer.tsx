/** Attribution the brief asks for: whose specs, whose licences. */
export function Footer() {
  return (
    <footer className="no-print border-t border-rule bg-paper">
      <div className="mx-auto grid max-w-[1360px] gap-x-10 gap-y-2 px-4 py-6 text-[14px] leading-[1.6] text-ink-mute sm:px-6 md:grid-cols-2 lg:px-8">
        <p>
          Product names and specifications belong to Makedo and ChompShop. The linked 3D models stay under their
          creators' Creative Commons or personal licences - check each listing before you print or share.
        </p>
        <p>
          Each card is an idea, not a set of instructions: an adult reads the safety note and checks the tools before
          younger makers start cutting.
        </p>
      </div>
    </footer>
  );
}
