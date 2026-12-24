@include('tenant.students.id-cards.templates._back-shared', [
    'card' => $card,
    'layoutMode' => 'landscape',
    'variant' => 'left-stripe',
    'accent' => '#0f8a5f',
    'topBarBg' => '#0f8a5f',
    'bottomBarBg' => '#0f8a5f',
    'accentSoft' => '#ecfdf5',
    'accentText' => '#065f46',
])
