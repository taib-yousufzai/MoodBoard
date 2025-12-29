@echo off
echo Moving image folders to public directory...

move "bedroom" "public\" 2>nul && echo Moved bedroom || echo bedroom not found
move "celling design" "public\" 2>nul && echo Moved celling design || echo celling design not found
move "dining area" "public\" 2>nul && echo Moved dining area || echo dining area not found
move "kitchen" "public\" 2>nul && echo Moved kitchen || echo kitchen not found
move "living room" "public\" 2>nul && echo Moved living room || echo living room not found
move "stair wall desin" "public\" 2>nul && echo Moved stair wall desin || echo stair wall desin not found
move "tv unit" "public\" 2>nul && echo Moved tv unit || echo tv unit not found
move "wall molding" "public\" 2>nul && echo Moved wall molding || echo wall molding not found
move "wall panaling" "public\" 2>nul && echo Moved wall panaling || echo wall panaling not found
move "wardrobe" "public\" 2>nul && echo Moved wardrobe || echo wardrobe not found
move "washroom" "public\" 2>nul && echo Moved washroom || echo washroom not found

echo.
echo Done! All image folders have been moved to public/
echo You can now run: npm run dev
pause
