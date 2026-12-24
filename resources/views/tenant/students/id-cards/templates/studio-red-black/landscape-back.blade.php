@include('tenant.students.id-cards.templates._back-shared', [
    'card' => $card,
    'layoutMode' => 'landscape',
    'variant' => 'band',
    'accent' => '#db1f26',
    'topBarBg' => '#111111',
    'bottomBarBg' => '#db1f26',
    'accentSoft' => '#fef2f2',
    'accentText' => '#b91c1c',
])
